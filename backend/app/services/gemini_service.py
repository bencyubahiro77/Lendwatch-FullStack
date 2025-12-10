from typing import AsyncGenerator
from google import genai
from google.genai import types
from app.utils.config_env import settings

client = genai.Client(api_key=settings.gemini_key)


async def get_gemini_response(user_message: str) -> AsyncGenerator[str, None]:
    """
    Sends a user message to Gemini and yields the response text.
    Thoughts are always included internally.
    """
    try:
        # Always include thoughts
        config = types.GenerateContentConfig(
            thinking_config=types.ThinkingConfig(include_thoughts=True)
        )

        # Just the user message
        contents = [user_message]

        response_stream = client.models.generate_content_stream(
            model="gemini-2.5-flash",
            contents=contents,
            config=config,
        )

        for chunk in response_stream:
            for part in chunk.candidates[0].content.parts:
                # skip thought parts internally handled by the model
                if getattr(part, "thought", False):
                    continue
                if part.text:
                    yield part.text

    except Exception as e:
        import traceback
        yield f"\n[ERROR: {e}]\n{traceback.format_exc()}\n"
