from typing import AsyncGenerator
from google import genai
from google.genai.types import Content, Part, FunctionCall, FunctionResponse
from app.utils.gemini_tools import tool_get_borrowers, get_borrowers_tool
from app.utils.config_env import settings
import json

client = genai.Client(api_key=settings.gemini_key)


async def get_gemini_response(
    user_message: str, token: str
) -> AsyncGenerator[str, None]:
    try:
        # System instruction to guide the AI
        system_instruction = """You are a helpful assistant for a lending application called Credora. 
When users ask questions about their borrowers (names, phone numbers, count, details), you MUST use the get_borrowers tool to fetch the current data before answering.
Always use the tool to get real data rather than making assumptions or asking for more information."""

        # Initialize conversation history
        conversation_history = [Content(role="user", parts=[Part(text=user_message)])]

        # First call to Gemini with tools
        response = client.models.generate_content(
            model="gemini-2.5-flash-lite",
            contents=conversation_history,
            config={
                "tools": [get_borrowers_tool],
                "temperature": 0.7,
                "system_instruction": system_instruction,
            },
        )

        # Check if the model wants to call a function
        if response.candidates[0].content.parts:
            for part in response.candidates[0].content.parts:
                print(
                    f"[DEBUG] Part type: {type(part)}, has function_call: {hasattr(part, 'function_call')}, has text: {hasattr(part, 'text')}"
                )

                # If it's a function call
                if hasattr(part, "function_call") and part.function_call:
                    function_call = part.function_call
                    print(f"[DEBUG] AI wants to call function: {function_call.name}")

                    # Add the assistant's function call to history
                    conversation_history.append(
                        Content(role="model", parts=[Part(function_call=function_call)])
                    )

                    # Execute the function
                    if function_call.name == "get_borrowers":
                        print(f"[DEBUG] Executing get_borrowers...")
                        function_result = await tool_get_borrowers(token=token)
                        print(f"[DEBUG] Function result: {function_result}")

                        # Add function response to history
                        conversation_history.append(
                            Content(
                                role="user",
                                parts=[
                                    Part(
                                        function_response=FunctionResponse(
                                            name="get_borrowers",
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
                                "tools": [get_borrowers_tool],
                                "temperature": 0.7,
                            },
                        )

                        # Stream the final response
                        for chunk in final_response_stream:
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

        yield f"[ERROR: {e}]\n{traceback.format_exc()}"
