from fastapi import APIRouter, Depends, Request, Query, Path
from app.schemas.loan import LoanCreate, LoanResponse, LoanUpdate, BorrowerLoansResponse
from app.middleware.protection import auth_middleware
from app.middleware.api_key_auth import verify_api_key
from app.controllers.loan import LoanController

router = APIRouter()

@router.post(
    "/create-loan",
    response_model=LoanResponse,
    dependencies=[Depends(auth_middleware())]
)
async def create_loan(request: Request, load_data: LoanCreate):
    return await LoanController.create_loan(request, load_data)


@router.get(
    "/get-my-loans",
    dependencies=[Depends(auth_middleware())]
)
async def get_all_loans(
    request: Request,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    sortBy: str = Query("created_at"),
    sortOrder: str = Query("desc", pattern="^(asc|desc)$"),
    search: str = Query(None),
    filterStatus: str = Query(None),
    borrowerId: int = Query(None),
    minAmount: float = Query(None, ge=0),
    maxAmount: float = Query(None, ge=0)
):
    return await LoanController.get_all_loans(
        request, page, limit, sortBy, sortOrder, search,
        filterStatus, borrowerId, minAmount, maxAmount
    )

@router.get(
    "/borrower/{borrower_id}/loans",
    response_model=BorrowerLoansResponse,
    dependencies=[Depends(auth_middleware())]
)
async def get_borrower_loans(request: Request, borrower_id: int = Path(..., gt=0)):
    return await LoanController.get_borrower_loans(request, borrower_id)


@router.patch(
    "/update-loan/{loan_id}",
    response_model=LoanResponse,
    dependencies=[Depends(auth_middleware())]
)
async def update_loan(
    request: Request, loan_id: int = Path(..., gt=0), loan_data: LoanUpdate = None
):
    return await LoanController.update_loan(request, loan_id, loan_data)


@router.delete("/delete-loan/{loan_id}", dependencies=[Depends(auth_middleware())])
async def delete_loan(request: Request, loan_id: int = Path(..., gt=0)):
    return await LoanController.delete_loan(request, loan_id)


@router.post("/send-due-reminders", dependencies=[Depends(verify_api_key)])
async def send_due_reminders():
    return await LoanController.send_due_reminders()
