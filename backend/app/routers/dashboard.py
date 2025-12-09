from fastapi import APIRouter, Depends, Request
from app.middleware.protection import auth_middleware
from app.services.dashboard_service import DashboardService

router = APIRouter()

@router.get("/summary", dependencies=[Depends(auth_middleware())])
async def get_dashboard_summary(request: Request):
    user_id = int(request.state.user.get("user_id"))
    return await DashboardService.get_summary(user_id=user_id)