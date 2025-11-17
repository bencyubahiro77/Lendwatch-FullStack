from fastapi import APIRouter, Request
from app.schemas.user import (
    UserLogin,
    LoginResponse,
    OTPVerify,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ResetTokenResponse,
)
from app.controllers.auth import AuthController

router = APIRouter()

# ============= Authentication routes =============

@router.post("/req-login-otp")
async def request_login_otp(user: UserLogin, request: Request):
    return await AuthController.request_login_otp(user, request)


@router.post("/login", response_model=LoginResponse)
async def login(data: OTPVerify, request: Request):
    return await AuthController.login(data, request)

# ============= Password Reset routes =============

@router.post("/req-pass-reset-otp")
async def request_password_reset_OTP(reset_request: ForgotPasswordRequest, request: Request):
    return await AuthController.request_password_reset_otp(reset_request, request)


@router.post("/verify-reset-otp", response_model=ResetTokenResponse)
async def verify_reset_otp(data: OTPVerify, request: Request):
    return await AuthController.verify_reset_otp(data, request)


@router.post("/reset-password")
async def change_password(request: ResetPasswordRequest):
    return await AuthController.reset_password(request)
