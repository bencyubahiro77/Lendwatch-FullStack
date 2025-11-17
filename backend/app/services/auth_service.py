from app.db.models.user import User
from app.db.models.otp import OTP, OTPPurpose
from app.core.security import hash_password, verify_password
from fastapi import HTTPException, status
from app.core.security import generate_and_send_otp
from app.utils.validator import validate_password

class AuthService:
    @staticmethod    
    async def authenticate_user(email: str, password: str):
        user = await User.get_or_none(email=email)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect Email or Password"
            )

        if not verify_password(password, user.password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect Email or Password"
            )

        return await generate_and_send_otp(email, OTPPurpose.LOGIN)

    @staticmethod
    async def verify_otp(email: str, otp: int, purpose: OTPPurpose):
        data = await OTP.get_or_none(email=email)
        if not data or data.is_expired():
            # Clean up expired OTP if exists
            if data:
                await data.delete()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired OTP"
            )

        if data.purpose != purpose:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"OTP was not generated for {purpose.value}",
            )

        if str(data.otp) != str(otp):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid OTP"
            )

        await data.delete()

        user = await User.get(email=email)
        return user

    @staticmethod
    async def request_password_reset(email: str):
        user = await User.get_or_none(email=email)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="If the email exists, an OTP has been sent",
            )

        return await generate_and_send_otp(email, OTPPurpose.PASSWORD_RESET)

    @staticmethod
    async def reset_password(email: str, new_password: str):
        validate_password(new_password)
        user = await User.get_or_none(email=email)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
            )

        user.password = hash_password(new_password)
        await user.save()

        return {"message": "Password reset successful"}
