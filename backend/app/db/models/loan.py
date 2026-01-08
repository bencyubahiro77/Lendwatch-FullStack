from tortoise import fields, models
from datetime import date
from app.db.models.loanStatus import LoanStatus

class Loan(models.Model):
    id = fields.IntField(pk=True)
    amount = fields.DecimalField(max_digits=12, decimal_places=2)
    interest_rate = fields.DecimalField(max_digits=5, decimal_places=2)
    total_payable = fields.DecimalField(max_digits=12, decimal_places=2)
    due_date = fields.DateField()
    status = fields.CharEnumField(LoanStatus, default=LoanStatus.PENDING) 
    created_at = fields.DatetimeField(auto_now_add=True)
    updated_at = fields.DatetimeField(auto_now=True)

    borrower = fields.ForeignKeyField("models.Borrower", related_name="loans")

    class Meta:
        table = "loans"
    
    async def save(self, *args, **kwargs):
        self.total_payable = self.amount + (self.amount * self.interest_rate / 100)
        await super().save(*args, **kwargs)
    def __str__(self):
        return f"Loan {self.id} - {self.amount} for {self.borrower.name}"