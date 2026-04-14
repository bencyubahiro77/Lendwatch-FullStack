export interface User {
  id: string;
  email: string;
  full_name: string;
  phone_number: string;
  role: string;         // e.g. "Admin" | "User"
  is_admin: boolean;
  created_at?: string;
}

// Shape returned by GET /user/get-users
export interface AppUser {
  id: number;
  email: string;
  full_name: string;
  phone_number: string;
  role: "Admin" | "User";
  created_at: string;
}

export interface UserPagination {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface UsersResponse {
  users: AppUser[];
  pagination: UserPagination;
}

export interface UserState {
  items: AppUser[];
  pagination: UserPagination | null;
  isLoading: boolean;
  isLoadingMore: boolean;
  isRefreshing: boolean;
  isSaving: boolean;
  isDeleting: number | null;
  error: string | null;
  search: string;
}
