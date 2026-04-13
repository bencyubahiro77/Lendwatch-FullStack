export interface DashboardActivity {
  date: string;   // "2026-04-01"
  amount: number;
}

export interface TopBorrower {
  name: string;
  value: number; // loan_count
}

export interface UpcomingLoan {
  borrower: string;
  amount: number;
  due_date: string; // "2026-04-15"
  status: "PENDING" | "OVERDUE";
}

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
  recent_activity: DashboardActivity[];
  top_borrowers: TopBorrower[];
  upcoming_loans: UpcomingLoan[];
}

export interface DashboardState {
  summary: DashboardSummary | null;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
}
