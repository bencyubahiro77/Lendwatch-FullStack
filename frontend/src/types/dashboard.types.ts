export interface LoanStatusBreakdown {
    pending: number;
    overdue: number;
    paid: number;
    total: number;
}

export interface DashboardSummary {
    total_borrowers: number;
    total_active_loans: number;
    total_loan_amount: number;
    total_overdue_loans: number;
    loan_status_breakdown: LoanStatusBreakdown;
    recent_activity: { date: string; amount: number }[];
    top_borrowers: { name: string; value: number }[];
    upcoming_loans: { borrower: string; amount: number; due_date: string; status: string }[];
}

export interface DashboardState {
    summary: DashboardSummary | null;
    loading: boolean;
    error: string | null;
}