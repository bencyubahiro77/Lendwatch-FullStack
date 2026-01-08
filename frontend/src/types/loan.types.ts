import type { Borrower } from './borrower.types';

// Loan-related types
export type LoanStatus = 'pending' | 'paid' | 'overdue';

export interface Loan {
  id: string;
  borrower_id: string;
  borrower?: Borrower;
  amount: number;
  total_payable?: number;
  interest_rate?: number;
  start_date: string;
  due_date?: string;
  status: LoanStatus
  notes?: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
}

export interface LoansState {
  loans: Loan[];
  total: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}

export interface LoanFiltersProps {
  search: string;
  statusFilter: string;
  onSearchChange: (search: string) => void;
  onStatusFilterChange: (status: string) => void;
}

export interface LoanFormData {
  borrower_id: string;
  amount: number | string;
  interest_rate?: number | string;
  due_date?: string;
  status: LoanStatus;
}

export interface LoanFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: LoanFormData) => Promise<void>;
  loan?: Loan | null;
  borrowers: Borrower[];
  loading?: boolean;
}

export interface LoanTableProps {
  loans: Loan[];
  onEdit: (loan: Loan) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  onSort?: (field: string) => void;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}
