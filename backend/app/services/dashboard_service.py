from app.db.models.loan import Loan
from app.db.models.borrower import Borrower
from app.db.models.loanStatus import LoanStatus
from tortoise.functions import Count
from datetime import datetime, timedelta


class DashboardService:
    @staticmethod
    async def get_summary(user_id: int):
        # Count total borrowers
        total_borrowers = await Borrower.filter(user_id=user_id).count()

        # Fetch all loan amounts and statuses in a single query
        all_loans = await Loan.filter(
            borrower__user_id=user_id
        ).values("amount", "status")

        pending_count = 0
        overdue_count = 0
        paid_count = 0
        total_loan_amount_raw = 0.0

        for row in all_loans:
            s = row["status"]
            if s == LoanStatus.PENDING:
                pending_count += 1
                total_loan_amount_raw += float(row["amount"] or 0)
            elif s == LoanStatus.OVERDUE:
                overdue_count += 1
                total_loan_amount_raw += float(row["amount"] or 0)
            elif s == LoanStatus.PAID:
                paid_count += 1

        total_loans = pending_count + overdue_count + paid_count
        total_loan_amount = round(total_loan_amount_raw, 2)
        total_active_loans = pending_count + overdue_count

        return {
            "total_borrowers": total_borrowers,
            "total_active_loans": total_active_loans,
            "total_loan_amount": total_loan_amount,
            "total_overdue_loans": overdue_count,
            "loan_status_breakdown": {
                "pending": pending_count,
                "overdue": overdue_count,
                "paid": paid_count,
                "total": total_loans,
            },
            "recent_activity": await DashboardService.get_recent_activity(user_id),
            "top_borrowers": await DashboardService.get_top_borrowers(user_id),
            "upcoming_loans": await DashboardService.get_upcoming_loans(user_id),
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