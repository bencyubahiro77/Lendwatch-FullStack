from fastapi import APIRouter, Depends
from app.services.gemini_service import get_gemini_response
from fastapi.responses import StreamingResponse
from app.middleware.protection import auth_middleware
from app.db.models.user import User

router = APIRouter()


@router.post("/chat", dependencies=[Depends(auth_middleware())])
async def chat(user_message: str):
    return StreamingResponse(get_gemini_response(user_message), media_type="text/plain")
