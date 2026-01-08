import re
from fastapi import HTTPException, status


def validate_password_strength(password: str) -> str:
    if len(password) < 10:
        raise ValueError("Password must be at least 10 characters long")
    if not re.search(r"[A-Z]", password):
        raise ValueError("Password must contain at least one uppercase letter")
    if not re.search(r"[a-z]", password):
        raise ValueError("Password must contain at least one lowercase letter")
    if not re.search(r"[0-9]", password):
        raise ValueError("Password must contain at least one digit")
    if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        raise ValueError("Password must contain at least one special character")
    return password


def validate_password(password: str) -> str:
    try:
        return validate_password_strength(password)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


def validate_phone_number(phone_number: str) -> str:
    # Remove any whitespace
    phone_number = phone_number.strip()

    # Check if it's exactly 10 characters
    if len(phone_number) != 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number must be exactly 10 digits",
        )

    # Check if it contains only digits
    if not phone_number.isdigit():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number must contain only numeric digits",
        )

    # Check if it starts with valid Rwanda prefixes (Airtel/MTN)
    valid_prefixes = ["078", "079", "072", "073"]
    if not any(phone_number.startswith(prefix) for prefix in valid_prefixes):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="We only support Airtel/MTN Rwanda phone numbers (078, 079, 072, 073)",
        )

    return phone_number
