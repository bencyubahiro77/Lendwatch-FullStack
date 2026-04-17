export type LoanStatus = "pending" | "paid" | "overdue";

export interface LoanBorrower {
  id: number;
  name: string;
  phone: string;
}

export interface Loan {
  id: number;
  borrower: LoanBorrower;
  amount: number;
  interest_rate: number;
  total_payable: number;
  due_date: string;       // ISO date "YYYY-MM-DD"
  status: LoanStatus;
  created_at: string;
  updated_at: string;
}

export interface LoanPagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface LoansResponse {
  loans: Loan[];
  pagination: LoanPagination;
}

export interface LoanState {
  items: Loan[];
  pagination: LoanPagination | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  isSaving: boolean;
  isDeleting: number | null;
  error: string | null;
  search: string;
  filterStatus: LoanStatus | "all";
}
