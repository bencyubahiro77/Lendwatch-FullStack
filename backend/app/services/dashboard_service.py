from app.db.models.loan import Loan
from app.db.models.borrower import Borrower
from app.db.models.loanStatus import LoanStatus
from tortoise.functions import Sum

class DashboardService:
    @staticmethod
    async def get_summary(user_id: int):
        # Count total borrowers
        total_borrowers = await Borrower.filter(user_id=user_id).count()
        
        # Calculate total loan amount (excluding PAID loans)
        total_amount_result = await Loan.filter(
            borrower__user_id=user_id,
            status__not=LoanStatus.PAID
        ).annotate(
            total=Sum("amount")
        ).values("total")
        
        total_loan_amount = round(float(total_amount_result[0]["total"] or 0.0), 2) if total_amount_result and total_amount_result[0]["total"] else 0.0
        
        # Count active loans (PENDING or OVERDUE)
        total_active_loans = await Loan.filter(
            borrower__user_id=user_id,
            status__in=[LoanStatus.PENDING, LoanStatus.OVERDUE]
        ).count()
        
        # Count overdue loans
        total_overdue_loans = await Loan.filter(
            borrower__user_id=user_id,
            status=LoanStatus.OVERDUE
        ).count()

        return {
            "total_borrowers": total_borrowers,
            "total_active_loans": total_active_loans,
            "total_loan_amount": total_loan_amount,
            "total_overdue_loans": total_overdue_loans
        }