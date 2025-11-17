from fastapi import HTTPException, status, Request
from app.middleware.rate_limiter import rate_limiter
from app.services.auth_service import AuthService
from app.core.security import (
    create_access_token,
    create_reset_token,
    verify_reset_token,
)
from app.db.models.otp import OTPPurpose


class AuthController:

    @staticmethod
    async def request_login_otp(user, request: Request):
        await rate_limiter(request, max_requests=5, window_seconds=300)
        return await AuthService.authenticate_user(
            email=user.email,
            password=user.password
        )

    @staticmethod
    async def login(data, request: Request):
        await rate_limiter(request, max_requests=10, window_seconds=300)

        db_user = await AuthService.verify_otp(
            email=data.email,
            otp=data.otp,
            purpose=OTPPurpose.LOGIN
        )

        token = create_access_token(
            data={
                "sub": str(db_user.id),
                "full_name": db_user.full_name,
                "email": db_user.email,
                "role": db_user.role.value,
            }
        )

        return {"access_token": token}

    @staticmethod
    async def request_password_reset_otp(reset_request, request: Request):
        await rate_limiter(request, max_requests=3, window_seconds=300)
        return await AuthService.request_password_reset(
            email=reset_request.email
        )

    @staticmethod
    async def verify_reset_otp(data, request: Request):
        await rate_limiter(request, max_requests=5, window_seconds=300)

        db_user = await AuthService.verify_otp(
            email=data.email,
            otp=data.otp,
            purpose=OTPPurpose.PASSWORD_RESET
        )

        reset_token = create_reset_token(email=db_user.email)
        return {"reset_token": reset_token}

    @staticmethod
    async def reset_password(data):
        try:
            email = verify_reset_token(data.reset_token)
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(e)
            )

        await AuthService.reset_password(
            email=email,
            new_password=data.new_password
        )

        return {"message": "Password reset successful"}
