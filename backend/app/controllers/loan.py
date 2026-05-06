from fastapi import Request
from app.services.loan_service import LoanService

class LoanController:

    @staticmethod
    async def create_loan(request: Request, loan_data):
        user_id = request.state.user.get("user_id")
        return await LoanService.create_loan(user_id=user_id, loan_data=loan_data)

    @staticmethod
    async def get_all_loans(
        request: Request,
        page,
        limit,
        sortBy,
        sortOrder,
        search,
        filterStatus,
        borrowerId,
        minAmount,
        maxAmount,
    ):
        user_id = request.state.user.get("user_id")
        return await LoanService.get_loans(
            user_id=user_id,
            page=page,
            limit=limit,
            sort_by=sortBy,
            sort_order=sortOrder,
            search=search,
            filter_status=filterStatus,
            borrower_id=borrowerId,
            min_amount=minAmount,
            max_amount=maxAmount,
        )

    @staticmethod
    async def get_borrower_loans(request: Request, borrower_id: int):
        user_id = request.state.user.get("user_id")
        return await LoanService.get_borrower_loans(
            user_id=user_id, borrower_id=borrower_id
        )

    @staticmethod
    async def update_loan(request: Request, loan_id: int, loan_data):
        user_id = request.state.user.get("user_id")
        return await LoanService.update_loan(
            user_id=user_id, loan_id=loan_id, loan_data=loan_data
        )

    @staticmethod
    async def delete_loan(request: Request, loan_id: int):
        user_id = request.state.user.get("user_id")
        return await LoanService.delete_loan(user_id=user_id, loan_id=loan_id)

    @staticmethod
    async def send_due_reminders():
        result = await LoanService.send_due_date_reminders()
        return {
            "message": f"Due date reminders sent to {result['emails_sent']} lender(s) covering {result['loans_found']} loan(s)",
            **result,
        }
