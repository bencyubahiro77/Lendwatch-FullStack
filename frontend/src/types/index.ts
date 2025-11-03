export interface User {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  role: string; // Role from JWT token (e.g., "Admin", "User", "Lender")
  is_admin: boolean; // Computed field for backward compatibility
  created_at?: string;
}

export interface Borrower {
  id: string;
  name: string;
  phone: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
}

export interface Loan {
  id: string;
  borrower_id: string;
  borrower?: Borrower;
  amount: number;
  interest_rate?: number;
  start_date: string;
  due_date?: string;
  status: 'pending' | 'active' | 'paid' | 'overdue';
  notes?: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
}

export interface PaginationParams {
  skip?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface LoginRequest {
  email: string;
  otp: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export type AuthCheckerProps={
  children: React.ReactNode;
}

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

export interface LoansState {
  loans: Loan[];
  total: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface BorrowersState {
  borrowers: Borrower[];
  total: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}

export interface UsersState {
  users: User[];
  total: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}