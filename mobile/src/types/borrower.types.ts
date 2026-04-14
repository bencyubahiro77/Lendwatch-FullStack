export interface Borrower {
  id: number;
  name: string;
  phone: string;
  user_id: number;
  created_at: string;
}

export interface BorrowerPagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface BorrowersResponse {
  borrowers: Borrower[];
  pagination: BorrowerPagination;
}

export interface BorrowerState {
  items: Borrower[];
  pagination: BorrowerPagination | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  isSaving: boolean;
  isDeleting: number | null; // borrower id being deleted
  error: string | null;
  search: string;
}
