from tortoise import fields, models
from datetime import date
from app.db.models.loanStatus import LoanStatus

class Loan(models.Model):
    id = fields.IntField(pk=True)
    amount = fields.DecimalField(max_digits=12, decimal_places=2)
    due_date = fields.DateField()
    status = fields.CharEnumField(LoanStatus, default=LoanStatus.PENDING) 
    created_at = fields.DatetimeField(auto_now_add=True)
    updated_at = fields.DatetimeField(auto_now=True)

    borrower = fields.ForeignKeyField("models.Borrower", related_name="loans")

    class Meta:
        table = "loans"

    def __str__(self):
        return f"Loan {self.id} - {self.amount} for {self.borrower.name}"