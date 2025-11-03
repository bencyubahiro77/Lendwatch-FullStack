import { Edit, Trash2, ArrowUpDown, Shield, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { User } from '@/types';

interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  onSort: (field: string) => void;
  sortField: string;
  sortOrder: 'asc' | 'desc';
}

export function UserTable({
  users,
  onEdit,
  onDelete,
  loading,
  onSort,
  sortField,
}: UserTableProps) {
  const SortIcon = ({ field }: { field: string }) => (
    <ArrowUpDown
      className={`ml-2 h-4 w-4 inline-block ${
        sortField === field ? 'text-primary' : 'text-muted-foreground opacity-50'
      }`}
    />
  );

  const getRoleBadge = (role: string) => {
    const isAdmin = role === 'Admin';
    return (
      <div className="flex items-center gap-1.5">
        {isAdmin ? (
          <Shield className="h-4 w-4 text-primary" />
        ) : (
          <UserIcon className="h-4 w-4 text-muted-foreground" />
        )}
        <span className="text-sm">{role}</span>
      </div>
    );
  };

  return (
    <Table>
        <TableHeader>
          <TableRow className="bg-[hsl(var(--table-header))] dark:bg-[#0d1b2a] border-b border-border hover:bg-[hsl(var(--table-header))]">
            <TableHead className="text-muted-foreground font-medium">
              <Button
                variant="ghost"
                onClick={() => onSort('full_name')}
                className="font-medium hover:text-foreground -ml-4"
              >
                Name
                <SortIcon field="full_name" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground font-medium">
              <Button
                variant="ghost"
                onClick={() => onSort('email')}
                className="font-medium hover:text-foreground -ml-4"
              >
                Email
                <SortIcon field="email" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground font-medium">
              <Button
                variant="ghost"
                onClick={() => onSort('role')}
                className="font-medium hover:text-foreground -ml-4"
              >
                Role
                <SortIcon field="role" />
              </Button>
            </TableHead>
            <TableHead className="text-muted-foreground font-medium">
              <Button
                variant="ghost"
                onClick={() => onSort('created_at')}
                className="font-medium hover:text-foreground -ml-4"
              >
                Created
                <SortIcon field="created_at" />
              </Button>
            </TableHead>
            <TableHead className="text-right text-muted-foreground font-medium">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                  Loading...
                </div>
              </TableCell>
            </TableRow>
          ) : users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                No users found
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => (
              <TableRow key={user.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                <TableCell className="text-foreground">{user.full_name.charAt(0).toUpperCase() + user.full_name.slice(1)}</TableCell>
                <TableCell className="text-foreground">{user.email}</TableCell>
                <TableCell>
                  {getRoleBadge(user.role)}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {user.created_at ? new Date(user.created_at).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                  }) : 'N/A'}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(user)}
                      className="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary"
                      title="Edit user"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(user.id)}
                      className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                      title="Delete user"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
  );
}
