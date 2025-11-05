// Borrower-related types
export interface Borrower {
  id: string;
  name: string;
  phone: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
}

export interface BorrowersState {
  borrowers: Borrower[];
  total: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}

export interface BorrowerFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
}

export interface BorrowerFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; phone: string }) => Promise<void>;
  borrower?: Borrower | null;
  loading?: boolean;
}

export interface BorrowerTableProps {
  borrowers: Borrower[];
  onEdit: (borrower: Borrower) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  onSort?: (field: string) => void;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}
