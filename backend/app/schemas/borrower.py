from pydantic import BaseModel, ConfigDict, field_validator, Field
from datetime import datetime
import re


class BorrowerCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="Borrower's full name")
    phone: str = Field(..., min_length=8, max_length=20, description="Borrower's phone number")
    
    @field_validator("name")
    def validate_name(cls, value):
        if not value or value.strip() == "":
            raise ValueError("Name cannot be empty")
        return value.strip()
    
    @field_validator("phone")
    def validate_phone(cls, value):
        # Remove common separators for validation
        cleaned = re.sub(r'[\s\-\(\)\.\+]', '', value)
        if not re.match(r'^\d{8,15}$', cleaned):
            raise ValueError("Phone number must contain 8-15 digits")
        return value


class BorrowerUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255, description="Borrower's full name")
    phone: str | None = Field(None, min_length=8, max_length=20, description="Borrower's phone number")
    
    @field_validator("name")
    def validate_name(cls, value):
        if value is not None:
            if not value or value.strip() == "":
                raise ValueError("Name cannot be empty")
            return value.strip()
        return value
    
    @field_validator("phone")
    def validate_phone(cls, value):
        if value is not None:
            # Remove common separators for validation
            cleaned = re.sub(r'[\s\-\(\)\.\+]', '', value)
            if not re.match(r'^\d{8,15}$', cleaned):
                raise ValueError("Phone number must contain 8-15 digits")
        return value


class BorrowerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    phone: str
    user_id: int
    created_at: datetime
