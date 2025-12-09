export interface DashboardState {
    summary: {
        total_borrowers: number;
        total_active_loans: number;
        total_loan_amount: number;
        total_overdue_loans: number;
        recent_activity: { date: string; amount: number }[];
        top_borrowers: { name: string; value: number }[];
        upcoming_loans: { borrower: string; amount: number; due_date: string; status: string }[];
    } | null;
    loading: boolean;
    error: string | null;
}