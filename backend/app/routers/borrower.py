from fastapi import APIRouter, Depends, Request, Query, Path
from app.middleware.protection import auth_middleware
from app.schemas.borrower import BorrowerCreate, BorrowerUpdate, BorrowerResponse
from app.services.borrower_service import BorrowerService


router = APIRouter()


@router.post("/create-borrower", dependencies=[Depends(auth_middleware())])
async def create_borrower(request: Request, borrower: BorrowerCreate):
    user_data = request.state.user
    user_id = user_data.get("user_id")
    new_borrower = await BorrowerService.create_borrower(borrower, user_id)
    return {"message": "Borrower created successfully", "borrower": new_borrower}


@router.get(
    "/get-borrowers",
    dependencies=[Depends(auth_middleware())],
)
async def get_borrowers(
    request: Request,
    page: int = Query(1, ge=1, description="Page number (starts at 1)"),
    limit: int = Query(10, ge=1, le=100, description="Number of items per page"),
    sortBy: str = Query("created_at", description="Field to sort by (created_at, name, phone, id)"),
    sortOrder: str = Query("desc", pattern="^(asc|desc)$", description="Sort order (asc or desc)"),
    search: str = Query(None, description="Search by name or phone number")
):
    user_data = request.state.user
    user_id = user_data.get("user_id")
    return await BorrowerService.get_all_borrowers(
        user_id=user_id,
        page=page,
        limit=limit,
        sort_by=sortBy,
        sort_order=sortOrder,
        search=search
    )

@router.patch(
    "/update-borrower/{borrower_id}",
    response_model=BorrowerResponse,
    dependencies=[Depends(auth_middleware())],
)
async def update_borrower(
    request: Request,
    borrower_id: int = Path(..., gt=0, description="Borrower ID"),
    borrower_data: BorrowerUpdate = None
):
    user_data = request.state.user
    user_id = user_data.get("user_id")
    return await BorrowerService.update_borrower(user_id=user_id, borrower_id=borrower_id, borrower_data=borrower_data)

@router.delete(
    "/delete-borrower/{borrower_id}",
    dependencies=[Depends(auth_middleware())],
)
async def remove_borrower(request: Request, borrower_id: int):
    user_data = request.state.user
    user_id = int(user_data.get("user_id"))
    del_borrower = await BorrowerService.delete_borrower(user_id, borrower_id)
    return del_borrower