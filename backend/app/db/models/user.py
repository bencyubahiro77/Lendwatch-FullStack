from tortoise import fields, models
from app.db.models.roles import UserRole


class User(models.Model):
    id = fields.IntField(pk=True)
    full_name = fields.CharField(max_length=255)
    email = fields.CharField(max_length=100, unique=True)
    phone_number = fields.CharField(max_length=10, unique=True)
    interest_rate = fields.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    password = fields.CharField(max_length=128)
    role = fields.CharEnumField(UserRole, default=UserRole.USER)
    created_at = fields.DatetimeField(auto_now_add=True)
    updated_at = fields.DatetimeField(auto_now=True)

    def __str__(self):
        return f"{self.email} ({self.role})"
