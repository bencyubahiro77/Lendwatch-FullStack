from pydantic import BaseModel, ConfigDict, field_validator, Field
from datetime import date, datetime

class LoanCreate(BaseModel):
    borrower_id: int = Field(..., gt=0, description="ID of the borrower")
    amount: float = Field(..., gt=0, description="Loan amount (must be positive)")
    due_date: date = Field(..., description="Loan due date")
    
    @field_validator("amount")
    def validate_amount(cls, value):
        if value <= 0:
            raise ValueError("Loan amount must be greater than 0")
        if value > 1_000_000_000:  # 1 billion limit
            raise ValueError("Loan amount exceeds maximum allowed")
        return round(value, 2)  # Round to 2 decimal places
    
    @field_validator("due_date")
    def validate_due_date(cls, value):
        if value < date.today():
            raise ValueError("Due date cannot be in the past")
        return value

class BorrowerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    name: str
    phone: str

class LoanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    borrower: BorrowerResponse
    amount: float
    due_date: date
    status: str
    created_at: datetime
    updated_at: datetime

class LoanUpdate(BaseModel):
    amount: float | None = Field(None, gt=0, description="Loan amount (must be positive)")
    due_date: date | None = Field(None, description="Loan due date")
    status: str | None = Field(None, description="Loan status (PENDING, PAID, OVERDUE)")
    
    @field_validator("amount")
    def validate_amount(cls, value):
        if value is not None:
            if value <= 0:
                raise ValueError("Loan amount must be greater than 0")
            if value > 1_000_000_000:
                raise ValueError("Loan amount exceeds maximum allowed")
            return round(value, 2)
        return value
    
    @field_validator("status")
    def validate_status(cls, value):
        if value is not None:
            valid_statuses = ["pending", "paid", "overdue"]
            if value.lower() not in valid_statuses:
                raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
            return value.lower()
        return value

class BorrowerLoansResponse(BaseModel):
    borrower: BorrowerResponse
    loans: list[LoanResponse]
    total_owed: float = Field(description="Total amount owed (excluding PAID loans)")
    active_loans_count: int = Field(description="Number of active loans (PENDING or OVERDUE)")
