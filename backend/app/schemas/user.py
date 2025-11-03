from pydantic import BaseModel, EmailStr, field_validator, Field, ConfigDict
from typing import Optional
from datetime import datetime
from app.db.models.roles import UserRole
from app.utils.validator import validate_password


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str

    @field_validator("password")
    def validate_password(cls, value):
        return validate_password(value)


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, description="New full name of the user")
    password: Optional[str] = Field(None, description="New password for the user")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    email: str
    full_name: str
    role: UserRole
    created_at: datetime

class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    role: UserRole

class OTPVerify(BaseModel):
    email: str
    otp: int


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    reset_token: str
    new_password: str


class ResetTokenResponse(BaseModel):
    reset_token: str
