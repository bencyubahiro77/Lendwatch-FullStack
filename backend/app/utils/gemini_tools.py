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

        async with httpx.AsyncClient() as client:
            res = await client.get(f"{host}/borrower/get-borrowers", headers=headers)
            res.raise_for_status()
            data = res.json()

            return data
    except Exception as e:
        print(f"[ERROR] Failed to get borrowers: {e}")
        return {
            "error": "Unable to fetch borrower data at the moment. Please try again."
        }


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


# Tool function that fetches loans data
async def tool_get_loans(token: str):
    try:
        host = os.getenv("API_BASE_URL")
        headers = {"Authorization": f"{token}"}

        async with httpx.AsyncClient() as client:
            res = await client.get(
                f"{host}/loan/get-my-loans?limit=100", headers=headers
            )
            res.raise_for_status()
            data = res.json()

            return data
    except Exception as e:
        print(f"[ERROR] Failed to get loans: {e}")
        return {"error": "Unable to fetch loan data at the moment. Please try again."}


# Define the loans tool declaration for Gemini
get_loans_tool = Tool(
    function_declarations=[
        FunctionDeclaration(
            name="get_loans",
            description="Fetches all loans from the user's account. Use this tool when users ask about: loan amounts, how much someone owes, due dates, loan status (pending/paid/overdue), total debt, or any loan-related information. Returns loan details including borrower name, amount, due_date, status, and timestamps.",
            parameters={"type": "object", "properties": {}, "required": []},
        )
    ]
)


# Tool function that fetches users data (admin only)
async def tool_get_users(token: str):
    try:
        host = os.getenv("API_BASE_URL")
        headers = {"Authorization": f"{token}"}

        async with httpx.AsyncClient() as client:
            res = await client.get(f"{host}/user/get-users?limit=100", headers=headers)
            res.raise_for_status()
            data = res.json()

            return data
    except Exception as e:
        print(f"[ERROR] Failed to get users: {e}")
        return {"error": "Unable to fetch user data at the moment. Please try again."}


# Define the users tool declaration for Gemini
get_users_tool = Tool(
    function_declarations=[
        FunctionDeclaration(
            name="get_users",
            description="Fetches all users in the system (ADMIN ONLY). Use this tool when admins ask about: total users, user count, user names, user roles, or any user-related information. Returns user details including full_name, email, role, and timestamps.",
            parameters={"type": "object", "properties": {}, "required": []},
        )
    ]
)
