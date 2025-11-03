from fastapi import APIRouter, HTTPException, status, Request
from app.middleware.rate_limiter import rate_limiter
from app.schemas.user import (
    UserLogin,
    LoginResponse,
    OTPVerify,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ResetTokenResponse,
)
from app.services.auth_service import AuthService
from app.core.security import (
    create_access_token,
    create_reset_token,
    verify_reset_token,
)
from app.db.models.otp import OTPPurpose

router = APIRouter()

# ============= Authentication routes =============


@router.post("/req-login-otp")
async def request_login_otp(user: UserLogin, request: Request):
    await rate_limiter(request, max_requests=5, window_seconds=300)
    return await AuthService.authenticate_user(email=user.email, password=user.password)


# verify OTP and return JWT token upon successful verification
@router.post("/login", response_model=LoginResponse)
async def login(data: OTPVerify, request: Request):
    await rate_limiter(request, max_requests=10, window_seconds=300)
    db_user = await AuthService.verify_otp(email=data.email, otp=data.otp, purpose=OTPPurpose.LOGIN)

    token = create_access_token(
        data={
            "sub": str(db_user.id),
            "full_name": db_user.full_name,
            "email": db_user.email,
            "role": db_user.role.value,
        }
    )

    return {"access_token": token}


# ============= Password Reset routes =============


@router.post("/req-pass-reset-otp")
async def request_password_reset_OTP(reset_request: ForgotPasswordRequest, request: Request):
    await rate_limiter(request, max_requests=3, window_seconds=300)
    return await AuthService.request_password_reset(email=reset_request.email)


@router.post("/verify-reset-otp", response_model=ResetTokenResponse)
async def verify_reset_otp(data: OTPVerify, request: Request):
    await rate_limiter(request, max_requests=5, window_seconds=300)
    db_user = await AuthService.verify_otp(
        email=data.email, otp=data.otp, purpose=OTPPurpose.PASSWORD_RESET
    )

    reset_token = create_reset_token(email=db_user.email)

    return {"reset_token": reset_token}


@router.post("/reset-password")
async def change_password(request: ResetPasswordRequest):
    try:
        email = verify_reset_token(request.reset_token)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    await AuthService.reset_password(email=email, new_password=request.new_password)
    return {"message": "Password reset successful"}
