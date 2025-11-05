from fastapi import APIRouter, Depends, Request, Query, Path
from app.schemas.loan import LoanCreate, LoanResponse, LoanUpdate, BorrowerLoansResponse
from app.services.loan_service import LoanService
from app.middleware.protection import auth_middleware


router = APIRouter()

@router.post("/create-loan",
   response_model= LoanResponse,
   dependencies=[Depends(auth_middleware())]            
)
async def create_loan(load_data: LoanCreate, request: Request):
    user_data = request.state.user
    user_id = user_data.get("user_id")
    return await LoanService.create_loan(user_id=user_id, loan_data=load_data)

@router.get("/get-my-loans",
   dependencies=[Depends(auth_middleware())]            
)
async def get_all_loans(
    request: Request,
    page: int = Query(1, ge=1, description="Page number (starts at 1)"),
    limit: int = Query(10, ge=1, le=100, description="Number of items per page"),
    sortBy: str = Query("created_at", description="Field to sort by (created_at, due_date, amount, status, id)"),
    sortOrder: str = Query("desc", pattern="^(asc|desc)$", description="Sort order (asc or desc)"),
    search: str = Query(None, description="Search by borrower name"),
    filterStatus: str = Query(None, description="Filter by loan status (PENDING, PAID, OVERDUE, or ALL)"),
    borrowerId: int = Query(None, description="Filter by borrower ID"),
    minAmount: float = Query(None, ge=0, description="Minimum loan amount"),
    maxAmount: float = Query(None, ge=0, description="Maximum loan amount")
):
    user_data = request.state.user
    user_id = user_data.get("user_id")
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
        max_amount=maxAmount
    )

@router.get("/borrower/{borrower_id}/loans",
   response_model=BorrowerLoansResponse,
   dependencies=[Depends(auth_middleware())]
)
async def get_borrower_loans(
    request: Request,
    borrower_id: int = Path(..., gt=0, description="Borrower ID")
):
    user_data = request.state.user
    user_id = user_data.get("user_id")
    return await LoanService.get_borrower_loans(user_id=user_id, borrower_id=borrower_id)

@router.patch("/update-loan/{loan_id}",
   response_model=LoanResponse,
   dependencies=[Depends(auth_middleware())]
)
async def update_loan(
    request: Request,
    loan_id: int = Path(..., gt=0, description="Loan ID"),
    loan_data: LoanUpdate = None
):
    user_data = request.state.user
    user_id = user_data.get("user_id")
    return await LoanService.update_loan(user_id=user_id, loan_id=loan_id, loan_data=loan_data)

@router.delete("/delete-loan/{loan_id}",
   dependencies=[Depends(auth_middleware())]
)
async def delete_loan(
    request: Request,
    loan_id: int = Path(..., gt=0, description="Loan ID")
):
    user_data = request.state.user
    user_id = user_data.get("user_id")
    return await LoanService.delete_loan(user_id=user_id, loan_id=loan_id)
