from fastapi import APIRouter, Depends, Body, Query
from app.schemas.user import (
    UserCreate,
    UserRead,
    UserUpdate,
    UserResponse
)
from app.services.user_service import UserService
from app.middleware.protection import auth_middleware
from app.db.models.user import UserRole
from typing import List

router = APIRouter()

# ============= CRUD User routes =============

@router.post("/register", response_model=UserRead)
async def register_user(user: UserCreate):
    new_user = await UserService.create_user(
        email=user.email, 
        password=user.password, 
        full_name=user.full_name
    )
    return new_user

@router.get(
    "/get-users",
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value))],
)
async def get_users(
    page: int = Query(1, ge=1, description="Page number (starts at 1)"),
    limit: int = Query(10, ge=1, le=100, description="Number of items per page"),
    sortBy: str = Query("created_at", description="Field to sort by (created_at, email, full_name, id)"),
    sortOrder: str = Query("desc", pattern="^(asc|desc)$", description="Sort order (asc or desc)"),
    search: str = Query(None, description="Search by email or full name"),
    filterRole: str = Query(None, description="Filter by role (USER, ADMIN, or ALL)")
):
    return await UserService.get_all_users(
        page=page,
        limit=limit,
        sort_by=sortBy,
        sort_order=sortOrder,
        search=search,
        filter_role=filterRole
    )

@router.get(
    "/get-user/{user_id}",
    response_model=UserResponse,
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value, allow_self=True))],
)
async def get_single_user(user_id: int):
    return await UserService.get_user(user_id)

@router.put(
    "/update-user/{user_id}",
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value, allow_self=True))]
)
async def update_single_user(user_id: str, body: UserUpdate = Body(...)):
    return await UserService.update_user(user_id, body)

@router.delete(
    "/delete-user/{user_id}",
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value))],
)
async def delete_single_user(user_id: int):
    return await UserService.delete_user(user_id)