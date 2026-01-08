from app.db.models.user import User
from app.core.security import hash_password
from fastapi import HTTPException, status
from app.db.models.roles import UserRole
from app.utils.validator import validate_password
from typing import Dict, Any
from app.schemas.user import UserUpdate, UserResponse, UserRead
from tortoise.expressions import Q
import asyncio
from app.utils.email_sender import send_welcome_email
from fastapi.responses import JSONResponse


class UserService:
    @staticmethod
    async def create_user(
        email: str,
        password: str,
        full_name: str,
        phone_number: str,
        role: UserRole = UserRole.USER,
    ) -> UserRead:
        if not password:
            raise HTTPException(status_code=400, detail="Password is required")

        existing_user = await User.get_or_none(email=email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User already registered",
            )

        # Check if phone number already exists
        existing_phone = await User.get_or_none(phone_number=phone_number)
        if existing_phone:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Phone number already in use",
            )

        hashed = hash_password(password)

        user = await User.create(
            email=email,
            full_name=full_name,
            phone_number=phone_number,
            password=hashed,
            role=role,
        )

        asyncio.create_task(send_welcome_email(email, full_name))
        return JSONResponse(
            status_code=status.HTTP_201_CREATED,
            content={
                "message": "User registered successfully",
                "user": UserRead.model_validate(user).dict(),
            },
        )

    @staticmethod
    async def get_all_users(
        page: int = 1,
        limit: int = 10,
        sort_by: str = "created_at",
        sort_order: str = "desc",
        search: str = None,
        filter_role: str = None,
    ) -> Dict[str, Any]:
        # Validate pagination parameters
        validated_page = max(1, page)
        validated_limit = min(max(1, limit), 100)

        # Build query
        query = User.all()

        # Apply role filter
        if filter_role and filter_role != "ALL":
            query = query.filter(role=filter_role)

        # Apply search filter
        if search:
            query = query.filter(
                Q(email__icontains=search) | Q(full_name__icontains=search)
            )

        # Get total count before pagination
        total_count = await query.count()

        # Apply sorting
        order_prefix = "-" if sort_order == "desc" else ""
        valid_sort_fields = ["created_at", "email", "full_name", "id"]
        validated_sort_by = sort_by if sort_by in valid_sort_fields else "created_at"
        query = query.order_by(f"{order_prefix}{validated_sort_by}")

        # Calculate pagination
        total_pages = (
            total_count + validated_limit - 1
        ) // validated_limit  # Ceiling division
        skip = (validated_page - 1) * validated_limit
        has_next_page = validated_page < total_pages
        has_previous_page = validated_page > 1

        # Apply pagination
        users = await query.offset(skip).limit(validated_limit)

        # Return data with pagination metadata
        return {
            "users": [UserResponse.model_validate(user) for user in users],
            "pagination": {
                "currentPage": validated_page,
                "totalPages": total_pages,
                "totalCount": total_count,
                "pageSize": validated_limit,
                "hasNextPage": has_next_page,
                "hasPreviousPage": has_previous_page,
            },
        }

    @staticmethod
    async def get_user(user_id: int) -> UserResponse:
        user = await User.get_or_none(id=user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
            )
        return UserResponse.model_validate(user)

    @staticmethod
    async def update_user(user_id: str, body: UserUpdate):
        user = await User.get_or_none(id=user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
            )

        # Extract fields from body
        full_name = body.full_name
        phone_number = body.phone_number
        password = body.password

        # Ensure at least one field is provided
        if not full_name and not phone_number and not password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="You must provide at least one field to update",
            )

        if full_name:
            user.full_name = full_name

        if phone_number:
            # Check if phone number is already in use by another user
            existing_phone = await User.get_or_none(phone_number=phone_number)
            if existing_phone and existing_phone.id != user.id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Phone number already in use",
                )
            user.phone_number = phone_number

        if password:
            validate_password(password)
            user.password = hash_password(password)

        await user.save()
        return {"detail": "User updated successfully"}

    @staticmethod
    async def delete_user(user_id: str):
        user = await User.get_or_none(id=user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
            )
        await user.delete()
        return {"detail": "User deleted successfully"}