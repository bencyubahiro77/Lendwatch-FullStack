import { Shield, User as UserIcon } from 'lucide-react';
import type { UserTableProps, User } from '@/types';
import { GenericDataTable, type ColumnDef } from '@/components/shared/GenericDataTable';

export function UserTable({
  users,
  onEdit,
  onDelete,
  loading,
  onSort,
  sortField,
  sortOrder,
}: UserTableProps) {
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

  const columns: ColumnDef<User>[] = [
    {
      key: 'full_name',
      label: 'Name',
      sortable: true,
      render: (user) => {
        const name = user?.full_name || 'Unknown';
        return <span>{name.charAt(0).toUpperCase() + name.slice(1)}</span>;
      },
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'phone_number',
      label: 'Phone Number',
      sortable: true,
      render: (user) => user.phone_number,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (user) => getRoleBadge(user.role),
    },
    {
      key: 'created_at',
      label: 'Created',
      sortable: true,
      className: 'text-muted-foreground text-sm',
      render: (user) => (
        <span>
          {user.created_at
            ? new Date(user.created_at).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })
            : 'N/A'}
        </span>
      ),
    },
  ];

  return (
    <GenericDataTable
      data={users}
      columns={columns}
      onEdit={onEdit}
      onDelete={onDelete}
      loading={loading}
      onSort={onSort}
      sortField={sortField}
      sortOrder={sortOrder}
      emptyMessage="No users found"
      getItemId={(user) => user.id}
    />
  );
}
