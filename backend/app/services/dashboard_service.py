from app.db.models.loan import Loan
from app.db.models.borrower import Borrower
from app.db.models.loanStatus import LoanStatus
from tortoise.functions import Sum
from tortoise.functions import Count
from datetime import datetime, timedelta

class DashboardService:
    @staticmethod
    async def get_summary(user_id: int):
        # Count total borrowers
        total_borrowers = await Borrower.filter(user_id=user_id).count()
        
        # Calculate total loan amount (excluding PAID loans)
        amount_rows = await Loan.filter(
            borrower__user_id=user_id,
        ).exclude(
            status=LoanStatus.PAID
        ).values("amount")

        total_loan_amount_raw = sum(
            float(row["amount"]) for row in amount_rows
            if row["amount"] is not None
        )
        total_loan_amount = round(total_loan_amount_raw, 2)
        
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
            "total_overdue_loans": total_overdue_loans,
            "recent_activity": await DashboardService.get_recent_activity(user_id),
            "top_borrowers": await DashboardService.get_top_borrowers(user_id),
            "upcoming_loans": await DashboardService.get_upcoming_loans(user_id)
        }

    @staticmethod
    async def get_recent_activity(user_id: int):        
        today = datetime.now().date()
        thirty_days_ago = today - timedelta(days=29)
        
        # Initialize dates with 0
        activity_map = {}
        for i in range(30):
            date_val = thirty_days_ago + timedelta(days=i)
            activity_map[date_val.strftime("%Y-%m-%d")] = 0.0

        # Fetch loans created in last 30 days
        loans = await Loan.filter(
            borrower__user_id=user_id,
            created_at__gte=thirty_days_ago
        ).values("created_at", "amount")
        
        for loan in loans:
            date_str = loan["created_at"].strftime("%Y-%m-%d")
            if date_str in activity_map:
                activity_map[date_str] += float(loan["amount"])
                
        return [{"date": k, "amount": v} for k, v in activity_map.items()]

    @staticmethod
    async def get_top_borrowers(user_id: int):
        borrowers = await Borrower.filter(user_id=user_id)\
            .annotate(loan_count=Count("loans"))\
            .order_by("-loan_count")\
            .limit(5)\
            .values("name", "loan_count")
            
        return [{"name": b["name"], "value": b["loan_count"]} for b in borrowers]
        
    @staticmethod
    async def get_upcoming_loans(user_id: int):
        loans = await Loan.filter(
            borrower__user_id=user_id,
            status__in=[LoanStatus.PENDING, LoanStatus.OVERDUE]
        ).prefetch_related("borrower")\
         .order_by("due_date")\
         .limit(5)
         
        return [{
            "borrower": loan.borrower.name,
            "amount": float(loan.amount),
            "due_date": loan.due_date.strftime("%Y-%m-%d"),
            "status": loan.status
        } for loan in loans]