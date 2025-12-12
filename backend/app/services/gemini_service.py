from typing import AsyncGenerator
from google import genai
from google.genai.types import Content, Part, FunctionCall, FunctionResponse
from app.utils.gemini_tools import (
    tool_get_borrowers,
    get_borrowers_tool,
    tool_get_loans,
    get_loans_tool,
    tool_get_users,
    get_users_tool,
)
from app.utils.config_env import settings
import json

client = genai.Client(api_key=settings.gemini_key)


async def get_gemini_response(
    user_message: str, token: str, user_role: str = None
) -> AsyncGenerator[str, None]:
    try:
        # Determine if user is admin
        is_admin = user_role == "admin"

        # System instruction to guide the AI
        system_instruction = """You are a helpful assistant for a lending application called Credora. 
            When users ask questions about their borrowers (names, phone numbers, count, details), you MUST use the get_borrowers tool to fetch the current data before answering.
            When users ask about loans (amounts owed, due dates, loan status, debt), you MUST use the get_loans tool to fetch the current data before answering.
            When ADMIN users ask about users (total users, user count, user names, roles), you MUST use the get_users tool.
            For NON-ADMIN users asking about users/user data, respond: "You don't have access to user information. Only administrators can view user data."
            Always use the appropriate tools to get real data rather than making assumptions or asking for more information."""

        # Initialize conversation history
        conversation_history = [Content(role="user", parts=[Part(text=user_message)])]

        # Build tools list based on role
        tools = [get_borrowers_tool, get_loans_tool]
        if is_admin:
            tools.append(get_users_tool)

        # First call to Gemini with tools
        response = client.models.generate_content(
            model="gemini-2.5-flash-lite",
            contents=conversation_history,
            config={
                "tools": tools,
                "temperature": 0.7,
                "system_instruction": system_instruction,
            },
        )

        # Check if the model wants to call a function
        if response.candidates[0].content.parts:
            for part in response.candidates[0].content.parts:
                # If it's a function call
                if hasattr(part, "function_call") and part.function_call:
                    function_call = part.function_call

                    # Add the assistant's function call to history
                    conversation_history.append(
                        Content(role="model", parts=[Part(function_call=function_call)])
                    )

                    # Execute the function
                    function_result = None
                    if function_call.name == "get_borrowers":
                        function_result = await tool_get_borrowers(token=token)
                    elif function_call.name == "get_loans":
                        function_result = await tool_get_loans(token=token)
                    elif function_call.name == "get_users":
                        function_result = await tool_get_users(token=token)

                    # Add function response to history
                    if function_result is not None:
                        conversation_history.append(
                            Content(
                                role="user",
                                parts=[
                                    Part(
                                        function_response=FunctionResponse(
                                            name=function_call.name,
                                            response={"result": function_result},
                                        )
                                    )
                                ],
                            )
                        )

                        # Call Gemini again with the function result to get final answer
                        final_response_stream = client.models.generate_content_stream(
                            model="gemini-2.5-flash-lite",
                            contents=conversation_history,
                            config={
                                "tools": tools,
                                "temperature": 0.7,
                            },
                        )

                        # Stream the final response
                        for chunk in final_response_stream:
                            # Safety check: ensure candidates and parts exist
                            if (
                                chunk.candidates
                                and len(chunk.candidates) > 0
                                and chunk.candidates[0].content
                                and chunk.candidates[0].content.parts
                            ):
                                for chunk_part in chunk.candidates[0].content.parts:
                                    if hasattr(chunk_part, "text") and chunk_part.text:
                                        yield chunk_part.text
                        return

                # If it's regular text response (no function call needed)
                elif hasattr(part, "text") and part.text:
                    yield part.text
                    return

        # If no response parts, yield a default message
        yield "I'm not sure how to help with that. Could you rephrase your question?"

    except Exception as e:
        import traceback

        # Check for specific error types and provide user-friendly messages
        error_str = str(e)

        # Log the full error for debugging (server-side only)
        print(f"[GEMINI SERVICE ERROR] {error_str}\n{traceback.format_exc()}")

        # Rate limit error - check both in exception string and nested dict
        if (
            "429" in error_str
            or "RESOURCE_EXHAUSTED" in error_str
            or "quota" in error_str.lower()
        ):
            yield "I'm currently experiencing high demand. Please try again in a few moments. 🕐"

        # Authentication/Permission errors
        elif (
            "401" in error_str or "403" in error_str or "PERMISSION_DENIED" in error_str
        ):
            yield "I don't have permission to access that information. Please contact support if this persists."

        # API connection errors
        elif "connection" in error_str.lower() or "timeout" in error_str.lower():
            yield "I'm having trouble connecting to my services. Please try again in a moment."

        # Generic fallback
        else:
            yield "I encountered an unexpected issue. Please try rephrasing your question or contact support if this continues."
