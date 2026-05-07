from jose import JWTError, jwt, ExpiredSignatureError
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from pwdlib import PasswordHash
from app.db.models.otp import OTP, OTPPurpose
from app.utils.email_sender import send_otp_email
import os
import random

load_dotenv()

# environ raise error if variable not found
SECRET_KEY = os.environ["SECRET_KEY"]
ALGORITHM = os.environ["ALGORITHM"]
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ["ACCESS_TOKEN_EXPIRE_MINUTES"])
RESET_TOKEN_EXPIRE_MINUTES = int(os.environ["RESET_TOKEN_EXPIRE_MINUTES"])

# password hashing context
password_hash = PasswordHash.recommended()


def hash_password(password):
    return password_hash.hash(password)


def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def create_reset_token(email: str, expires_delta: timedelta | None = None):
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=RESET_TOKEN_EXPIRE_MINUTES)
    )
    to_encode = {"sub": email, "exp": expire, "type": "password_reset"}
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def verify_reset_token(token: str) -> str:
    # Verify reset token and return email if valid
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        token_type = payload.get("type")

        if email is None or token_type != "password_reset":
            raise ValueError("Invalid token")

        return email
    except Exception:
        raise ValueError("Invalid or expired token")


def decode_Access_token(token: str) -> dict:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload.get("sub"))  # ✅ numeric ID
        role = payload.get("role")
        email = payload.get("email")
        full_name = payload.get("full_name")

        if not user_id:
            raise JWTError("Invalid token: missing user id")

        return {
            "user_id": user_id,
            "email": email,
            "role": role,
            "full_name": full_name,
        }

    except ExpiredSignatureError:
        raise JWTError("Token has expired")
    except JWTError as e:
        raise JWTError(f"Token decoding failed: {str(e)}")


async def generate_and_send_otp(
    email: str, purpose: OTPPurpose, expiry_minutes: int = 2
):
    # Reusable function to generate and send OTP
    otp = random.randint(100000, 999999)
    expiry = datetime.now(timezone.utc) + timedelta(minutes=expiry_minutes)

    await OTP.update_or_create(
        defaults={"otp": str(otp), "expires_at": expiry, "purpose": purpose},
        email=email,
    )

    await send_otp_email(email, str(otp))
    return {"message": "OTP sent successfully"}
