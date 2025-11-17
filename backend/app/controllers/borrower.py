from fastapi import Request
from app.services.borrower_service import BorrowerService

class BorrowerController:

    @staticmethod
    async def create_borrower(request: Request, borrower):
        user_id = request.state.user.get("user_id")
        new_borrower = await BorrowerService.create_borrower(borrower, user_id)
        return {
            "message": "Borrower created successfully",
            "borrower": new_borrower
        }

    @staticmethod
    async def get_borrowers(request: Request, page, limit, sortBy, sortOrder, search):
        user_id = request.state.user.get("user_id")
        return await BorrowerService.get_all_borrowers(
            user_id=user_id,
            page=page,
            limit=limit,
            sort_by=sortBy,
            sort_order=sortOrder,
            search=search
        )

    @staticmethod
    async def update_borrower(request: Request, borrower_id, borrower_data):
        user_id = request.state.user.get("user_id")
        return await BorrowerService.update_borrower(
            user_id=user_id,
            borrower_id=borrower_id,
            borrower_data=borrower_data
        )

    @staticmethod
    async def remove_borrower(request: Request, borrower_id):
        user_id = int(request.state.user.get("user_id"))
        return await BorrowerService.delete_borrower(user_id, borrower_id)
