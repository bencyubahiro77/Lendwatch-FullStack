// User-related types
export interface User {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  role: string; 
  is_admin: boolean; 
  created_at?: string;
}

export interface UsersState {
  users: User[];
  total: number;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;
}

export interface UserFiltersProps {
  search: string;
  roleFilter: string;
  onSearchChange: (value: string) => void;
  onRoleFilterChange: (value: string) => void;
}

export interface UserFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { full_name: string; email: string;}) => Promise<void>;
  user?: User | null;
  loading?: boolean;
}

export interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  onSort: (field: string) => void;
  sortField: string;
  sortOrder: 'asc' | 'desc';
}
