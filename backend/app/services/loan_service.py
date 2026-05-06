from fastapi import HTTPException, status
from typing import Dict, Any
from app.db.models.borrower import Borrower
from app.db.models.loan import Loan
from app.db.models.user import User
from app.schemas.loan import LoanCreate, LoanResponse, LoanUpdate, BorrowerLoansResponse
from datetime import date, timedelta
from app.db.models.loanStatus import LoanStatus
from tortoise.expressions import Q
from decimal import Decimal
from collections import defaultdict
from app.utils.email_sender import send_due_reminder_email


class LoanService:
    @staticmethod
    async def create_loan(
        loan_data: LoanCreate, user_id: int
    ) -> LoanResponse:
        borrower = await Borrower.get_or_none(id=loan_data.borrower_id, user_id=user_id)
        if not borrower:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Borrower not found"
            )
        
        # Check active loans limit (max 3 active loans per borrower)
        active_loans_count = await Loan.filter(
            borrower_id=loan_data.borrower_id,
            status__in=[LoanStatus.PENDING, LoanStatus.OVERDUE]
        ).count()
        
        if active_loans_count >= 3:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Borrower already has 3 active loans. Cannot create more until one is paid."
            )

        # Only fetch lender if we need their default interest rate
        if loan_data.interest_rate is not None:
            final_interest = loan_data.interest_rate
        else:
            lender = await User.get(id=user_id)
            final_interest = lender.interest_rate
         
        new_loan = await Loan.create(**loan_data.model_dump(exclude={'interest_rate'}), interest_rate=final_interest)
        await new_loan.fetch_related("borrower")
        return LoanResponse.model_validate(new_loan)
    
    @staticmethod
    async def get_loans(
        user_id: int,
        page: int = 1,
        limit: int = 10,
        sort_by: str = "created_at",
        sort_order: str = "desc",
        search: str = None,
        filter_status: str = None,
        borrower_id: int = None,
        min_amount: float = None,
        max_amount: float = None
    ) -> Dict[str, Any]:
        # Validate pagination parameters
        validated_page = max(1, page)
        validated_limit = min(max(1, limit), 100)
        
        # Build query with prefetch for borrower
        query = Loan.filter(borrower__user_id=user_id).prefetch_related("borrower")
        
        # Apply status filter
        if filter_status and filter_status != "ALL":
            query = query.filter(status=filter_status)
        
        # Apply search filter (search in borrower name)
        if search:
            query = query.filter(borrower__name__icontains=search)
        
        # Apply borrower filter
        if borrower_id:
            query = query.filter(borrower_id=borrower_id)
        
        # Apply amount range filters
        if min_amount is not None:
            query = query.filter(amount__gte=min_amount)
        if max_amount is not None:
            query = query.filter(amount__lte=max_amount)
        
        # Get total count before pagination
        total_count = await query.count()
        
        # Apply sorting
        order_prefix = "-" if sort_order == "desc" else ""
        valid_sort_fields = ["created_at", "due_date", "amount", "status", "id"]
        validated_sort_by = sort_by if sort_by in valid_sort_fields else "created_at"
        query = query.order_by(f"{order_prefix}{validated_sort_by}")
        
        # Calculate pagination
        total_pages = (total_count + validated_limit - 1) // validated_limit
        skip = (validated_page - 1) * validated_limit
        has_next_page = validated_page < total_pages
        has_previous_page = validated_page > 1
        
        # Apply pagination
        loans = await query.offset(skip).limit(validated_limit)
        
        # Update overdue loans
        today = date.today()
        loans_to_update = []
        for loan in loans:
            if loan.status == LoanStatus.PENDING and loan.due_date < today:
                loan.status = LoanStatus.OVERDUE
                loans_to_update.append(loan)
        
        # Bulk update for better performance
        if loans_to_update:
            await Loan.bulk_update(loans_to_update, fields=['status'])

        # Return data with pagination metadata
        return {
            "loans": [LoanResponse.model_validate(loan) for loan in loans],
            "pagination": {
                "currentPage": validated_page,
                "totalPages": total_pages,
                "totalCount": total_count,
                "pageSize": validated_limit,
                "hasNextPage": has_next_page,
                "hasPreviousPage": has_previous_page
            }
        }
    
    @staticmethod
    async def get_borrower_loans(
        user_id: int, borrower_id: int
    ) -> BorrowerLoansResponse:
        """Get all loans for a specific borrower with total owed"""
        # Verify borrower belongs to user
        borrower = await Borrower.get_or_none(id=borrower_id, user_id=user_id)
        if not borrower:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Borrower not found"
            )
        
        # Get all loans for the borrower
        loans = await Loan.filter(borrower_id=borrower_id).prefetch_related("borrower").order_by("-created_at")
        
        # Update overdue loans
        today = date.today()
        loans_to_update = []
        for loan in loans:
            if loan.status == LoanStatus.PENDING and loan.due_date < today:
                loan.status = LoanStatus.OVERDUE
                loans_to_update.append(loan)
        
        if loans_to_update:
            await Loan.bulk_update(loans_to_update, fields=['status'])
        
        # Calculate total owed (excluding PAID loans)
        total_owed = sum(
            float(loan.total_payable) for loan in loans 
            if loan.status != LoanStatus.PAID
        )
        
        # Count active loans (PENDING or OVERDUE)
        active_loans_count = sum(
            1 for loan in loans 
            if loan.status in [LoanStatus.PENDING, LoanStatus.OVERDUE]
        )
        
        return BorrowerLoansResponse(
            borrower=borrower,
            loans=[LoanResponse.model_validate(loan) for loan in loans],
            total_owed=round(total_owed, 2),
            active_loans_count=active_loans_count
        )
    
    @staticmethod
    async def update_loan(
        user_id: int, loan_id: int, loan_data: LoanUpdate
    ) -> LoanResponse:
        # Get loan and verify it belongs to user
        loan = await Loan.get_or_none(id=loan_id, borrower__user_id=user_id).prefetch_related("borrower")
        if not loan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Loan not found"
            )
        
        # Check if loan is already paid
        if loan.status == LoanStatus.PAID:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot update a loan that is already paid."
            )
        
        # If changing status to PENDING or OVERDUE, check active loans limit
        if loan_data.status and loan_data.status in ["pending", "overdue"]:
            if loan.status == LoanStatus.PAID: 
                # Check if borrower already has 3 active loans
                active_loans_count = await Loan.filter(
                    borrower_id=loan.borrower.id,
                    status__in=[LoanStatus.PENDING, LoanStatus.OVERDUE]
                ).count()
                
                if active_loans_count >= 3:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Borrower already has 3 active loans."
                    )
        
        # Update fields if provided
        if loan_data.amount is not None:
            loan.amount = Decimal(str(loan_data.amount))
        
        if loan_data.interest_rate is not None:
            loan.interest_rate = Decimal(str(loan_data.interest_rate))
        
        if loan_data.due_date is not None:
            loan.due_date = loan_data.due_date
            
        if loan_data.status == LoanStatus.PAID:
            loan.status = LoanStatus.PAID
        elif loan_data.due_date is not None:
            # AUTO-UPDATE STATUS BASED ON NEW DATE 
            today = date.today()
            if loan_data.due_date > today:
                loan.status = LoanStatus.PENDING
            elif loan_data.due_date <= today:
                loan.status = LoanStatus.OVERDUE    
        elif loan_data.status is not None:
            loan.status = loan_data.status
        
        await loan.save()
        await loan.refresh_from_db()
        
        return LoanResponse.model_validate(loan)
    
    @staticmethod
    async def delete_loan(user_id: int, loan_id: int) -> Dict[str, str]:
        loan = await Loan.get_or_none(id=loan_id, borrower__user_id=user_id).prefetch_related("borrower")
        if not loan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Loan not found"
            )

        await loan.delete()
        return {"message": "Loan deleted successfully"}

    @staticmethod
    async def send_due_date_reminders() -> dict:
        target_date = date.today() + timedelta(days=2)

        loans = await Loan.filter(
            due_date=target_date,
            status=LoanStatus.PENDING,
        ).prefetch_related("borrower", "borrower__user")

        if not loans:
            return {"emails_sent": 0, "loans_found": 0}

        user_loans: dict[int, dict] = defaultdict(lambda: {"user": None, "loans": []})
        for loan in loans:
            user = loan.borrower.user
            entry = user_loans[user.id]
            entry["user"] = user
            entry["loans"].append(
                {
                    "borrower_name": loan.borrower.name,
                    "borrower_phone": loan.borrower.phone,
                    "amount": float(loan.total_payable),
                    "due_date": loan.due_date.strftime("%B %d, %Y"),
                }
            )

        emails_sent = 0
        for entry in user_loans.values():
            user = entry["user"]
            await send_due_reminder_email(
                recipient=user.email,
                full_name=user.full_name,
                due_loans=entry["loans"],
            )
            emails_sent += 1

        return {"emails_sent": emails_sent, "loans_found": len(loans)}