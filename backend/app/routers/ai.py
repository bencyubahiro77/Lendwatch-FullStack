from fastapi import APIRouter, Depends, Body, Header, Request
from fastapi.responses import StreamingResponse
from app.middleware.protection import auth_middleware
from app.services.gemini_service import get_gemini_response

router = APIRouter()

@router.post("/chat", dependencies=[Depends(auth_middleware())])
async def chat(
    request: Request,
    user_message: str = Body(..., embed=True),
    authorization: str = Header(None),
):
    # Get user role from request.state
    user_role = request.state.user.get("role")

    # Pass the token and role to the AI service
    async def response_stream():
        async for chunk in get_gemini_response(
            user_message, token=authorization, user_role=user_role
        ):
            yield chunk

    return StreamingResponse(response_stream(), media_type="text/plain")
