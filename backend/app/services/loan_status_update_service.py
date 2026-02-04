from datetime import date
from app.db.models.loan import Loan
from app.db.models.loanStatus import LoanStatus


class LoanStatusUpdateService:
    @staticmethod
    async def update_overdue_loans() -> int:
        today = date.today()
        # Find all pending loans where due_date is in the past
        overdue_loans = await Loan.filter(status=LoanStatus.PENDING, due_date__lt=today)

        if not overdue_loans:
            return 0

        # Update status to OVERDUE
        for loan in overdue_loans:
            loan.status = LoanStatus.OVERDUE

        # Bulk update for performance
        await Loan.bulk_update(overdue_loans, fields=["status"])

        return len(overdue_loans)
