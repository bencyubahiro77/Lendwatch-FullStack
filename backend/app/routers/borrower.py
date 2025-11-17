from fastapi import APIRouter, Depends, Request, Query, Path
from app.middleware.protection import auth_middleware
from app.schemas.borrower import BorrowerCreate, BorrowerUpdate, BorrowerResponse
from app.controllers.borrower import BorrowerController

router = APIRouter()


@router.post("/create-borrower", dependencies=[Depends(auth_middleware())])
async def create_borrower(request: Request, borrower: BorrowerCreate):
    return await BorrowerController.create_borrower(request, borrower)


@router.get(
    "/get-borrowers",
    dependencies=[Depends(auth_middleware())]
)
async def get_borrowers(
    request: Request,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    sortBy: str = Query("created_at"),
    sortOrder: str = Query("desc", pattern="^(asc|desc)$"),
    search: str = Query(None)
):
    return await BorrowerController.get_borrowers(
        request, page, limit, sortBy, sortOrder, search
    )


@router.patch(
    "/update-borrower/{borrower_id}",
    response_model=BorrowerResponse,
    dependencies=[Depends(auth_middleware())],
)
async def update_borrower(
    request: Request,
    borrower_id: int = Path(..., gt=0),
    borrower_data: BorrowerUpdate = None
):
    return await BorrowerController.update_borrower(request, borrower_id, borrower_data)


@router.delete(
    "/delete-borrower/{borrower_id}",
    dependencies=[Depends(auth_middleware())]
)
async def remove_borrower(request: Request, borrower_id: int):
    return await BorrowerController.remove_borrower(request, borrower_id)
