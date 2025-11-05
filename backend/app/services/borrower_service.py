from app.db.models.borrower import Borrower
from app.schemas.borrower import BorrowerCreate, BorrowerUpdate, BorrowerResponse
from fastapi import HTTPException, status
from typing import Dict, Any
from tortoise.expressions import Q


class BorrowerService:
    @staticmethod
    async def create_borrower(
        borrower_data: BorrowerCreate, user_id: int
    ) -> BorrowerResponse:
        new_borrower = await Borrower.create(
            **borrower_data.model_dump(), user_id=user_id
        )
        return BorrowerResponse.model_validate(new_borrower)

    @staticmethod
    async def get_all_borrowers(
        user_id: int,
        page: int = 1,
        limit: int = 10,
        sort_by: str = "created_at",
        sort_order: str = "desc",
        search: str = None
    ) -> Dict[str, Any]:
        # Validate pagination parameters
        validated_page = max(1, page)
        validated_limit = min(max(1, limit), 100)
        
        # Build query
        query = Borrower.filter(user_id=user_id)
        
        # Apply search filter
        if search:
            query = query.filter(
                Q(name__icontains=search) | Q(phone__icontains=search)
            )
        
        # Get total count before pagination
        total_count = await query.count()
        
        # Apply sorting
        order_prefix = "-" if sort_order == "desc" else ""
        valid_sort_fields = ["created_at", "name", "phone", "id"]
        validated_sort_by = sort_by if sort_by in valid_sort_fields else "created_at"
        query = query.order_by(f"{order_prefix}{validated_sort_by}")
        
        # Calculate pagination
        total_pages = (total_count + validated_limit - 1) // validated_limit
        skip = (validated_page - 1) * validated_limit
        has_next_page = validated_page < total_pages
        has_previous_page = validated_page > 1
        
        # Apply pagination
        borrowers = await query.offset(skip).limit(validated_limit)
        
        # Return data with pagination metadata
        return {
            "borrowers": [BorrowerResponse.model_validate(borrower) for borrower in borrowers],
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
    async def update_borrower(
        user_id: int, borrower_id: int, borrower_data: BorrowerUpdate
    ) -> BorrowerResponse:
        # Get borrower and verify it belongs to user
        borrower = await Borrower.get_or_none(id=borrower_id, user_id=user_id)
        if not borrower:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Borrower not found"
            )
        
        # Update fields if provided
        if borrower_data.name is not None:
            borrower.name = borrower_data.name
        
        if borrower_data.phone is not None:
            borrower.phone = borrower_data.phone
        
        await borrower.save()
        await borrower.refresh_from_db()
        
        return BorrowerResponse.model_validate(borrower)
    
    @staticmethod
    async def delete_borrower(user_id: int, borrower_id:int):
        borrower = await Borrower.get_or_none(id=borrower_id, user_id=user_id)
        if not borrower:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Borrower not found"
            )
        # Delete the borrower
        await borrower.delete()
        return {"detail": "Borrower deleted successfully"}