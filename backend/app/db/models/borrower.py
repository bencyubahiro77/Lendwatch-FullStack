from tortoise import fields
from tortoise.models import Model


class Borrower(Model):
    id = fields.IntField(pk=True)
    name = fields.CharField(max_length=255)
    phone = fields.CharField(max_length=20)
    created_at = fields.DatetimeField(auto_now_add=True)
    updated_at = fields.DatetimeField(auto_now=True)

    # Foreign key to the user (lender) who owns this borrower record
    user = fields.ForeignKeyField("models.User", related_name="borrowers")

    class Meta:
        # Phone number must be unique per user
        # This allows different users to have borrowers with the same phone
        unique_together = (("user", "phone"),)
        table = "borrowers"
        
    def __str__(self):
        return f"{self.name} ({self.phone})"
