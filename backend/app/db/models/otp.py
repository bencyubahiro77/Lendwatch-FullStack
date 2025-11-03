from tortoise import fields, models
from datetime import datetime, timezone
from enum import Enum


class OTPPurpose(str, Enum):
    LOGIN = "login"
    PASSWORD_RESET = "password_reset"


class OTP(models.Model):
    email = fields.CharField(max_length=255, pk=True)
    otp = fields.CharField(max_length=6)
    purpose = fields.CharEnumField(OTPPurpose, default=OTPPurpose.LOGIN)
    created_at = fields.DatetimeField(auto_now_add=True)
    expires_at = fields.DatetimeField()

    class Meta:
        table = "otp_codes"

    def is_expired(self) -> bool:
        return datetime.now(timezone.utc) > self.expires_at
