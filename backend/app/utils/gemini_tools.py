import httpx
import os
from dotenv import load_dotenv
from google.genai.types import Tool, FunctionDeclaration

load_dotenv()


# Tool function that fetches borrowers data
async def tool_get_borrowers(token: str):
    try:
        host = os.getenv("API_BASE_URL")
        headers = {"Authorization": f"{token}"}

        print(f"[DEBUG] Calling API: {host}/borrower/get-borrowers")
        print(f"[DEBUG] Token: {token[:20]}..." if token else "[DEBUG] No token!")

        async with httpx.AsyncClient() as client:
            res = await client.get(f"{host}/borrower/get-borrowers", headers=headers)
            res.raise_for_status()
            data = res.json()

            print(f"[DEBUG] API Response: {data}")

            # Return the full response so AI can answer detailed questions
            return data
    except Exception as e:
        print(f"[ERROR] Failed to get borrowers: {e}")
        raise


# Define the tool declaration for Gemini
get_borrowers_tool = Tool(
    function_declarations=[
        FunctionDeclaration(
            name="get_borrowers",
            description="Fetches the complete list of borrowers from the user's account. Use this tool whenever the user asks about borrowers, including questions about: borrower names, phone numbers, total count, borrower details, or any borrower-related information. Returns borrower details (id, name, phone, user_id, created_at) and pagination info.",
            parameters={"type": "object", "properties": {}, "required": []},
        )
    ]
)
