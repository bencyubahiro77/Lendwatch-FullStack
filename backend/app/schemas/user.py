from pydantic import BaseModel, EmailStr, field_validator, Field, ConfigDict
from typing import Optional
from datetime import datetime
from app.db.models.roles import UserRole
from app.utils.validator import validate_password, validate_phone_number


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    phone_number: str
    password: str

    @field_validator("password")
    def validate_password_field(cls, value):
        return validate_password(value)

    @field_validator("phone_number")
    def validate_phone_number_field(cls, value):
        return validate_phone_number(value)


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(None, description="New full name of the user")
    phone_number: Optional[str] = Field(
        None, description="New phone number of the user"
    )
    password: Optional[str] = Field(None, description="New password for the user")

    @field_validator("phone_number")
    def validate_phone_number_field(cls, value):
        if value is not None:
            return validate_phone_number(value)
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    phone_number: str
    role: UserRole
    created_at: datetime

class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    phone_number: str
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
