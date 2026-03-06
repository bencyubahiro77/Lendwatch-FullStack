from fastapi import APIRouter, Depends, Header, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
from app.middleware.protection import auth_middleware
from app.services.gemini_service import get_gemini_response

router = APIRouter()


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    user_message: str
    history: Optional[List[ChatMessage]] = []


@router.post("/chat", dependencies=[Depends(auth_middleware())])
async def chat(
    request: Request,
    body: ChatRequest,
    authorization: str = Header(None),
):
    user_role = request.state.user.get("role")
    history = [m.model_dump() for m in body.history] if body.history else []

    async def response_stream():
        async for chunk in get_gemini_response(
            body.user_message,
            token=authorization,
            user_role=user_role,
            history=history,
        ):
            yield chunk

    return StreamingResponse(response_stream(), media_type="text/plain")
