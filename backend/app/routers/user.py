from fastapi import APIRouter, Depends, Body, Query
from typing import List
from app.schemas.user import (
    UserCreate,
    UserRead,
    UserUpdate,
    UserResponse
)
from app.middleware.protection import auth_middleware
from app.controllers.user import UserController
from app.db.models.user import UserRole

router = APIRouter()


@router.post("/register", response_model=UserRead)
async def register_user(user: UserCreate):
    return await UserController.register_user(user)

@router.get(
    "/get-users",
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value))],
)
async def get_users(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    sortBy: str = Query("created_at"),
    sortOrder: str = Query("desc", pattern="^(asc|desc)$"),
    search: str = Query(None),
    filterRole: str = Query(None)
):
    return await UserController.get_users(
        page, limit, sortBy, sortOrder, search, filterRole
    )


@router.get(
    "/get-user/{user_id}",
    response_model=UserResponse,
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value, allow_self=True))],
)
async def get_single_user(user_id: int):
    return await UserController.get_user(user_id)


@router.put(
    "/update-user/{user_id}",
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value, allow_self=True))],
)
async def update_single_user(user_id: int, body: UserUpdate = Body(...)):
    return await UserController.update_user(user_id, body)


@router.delete(
    "/delete-user/{user_id}",
    dependencies=[Depends(auth_middleware(required_role=UserRole.ADMIN.value))],
)
async def delete_single_user(user_id: int):
    return await UserController.delete_user(user_id)
