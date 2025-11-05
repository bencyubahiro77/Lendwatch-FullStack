import type { BorrowerTableProps, Borrower } from '@/types';
import { GenericDataTable, type ColumnDef } from '@/components/shared/GenericDataTable';

export function BorrowerTable({
  borrowers,
  onEdit,
  onDelete,
  loading = false,
  onSort,
  sortField,
  sortOrder,
}: BorrowerTableProps) {
  const columns: ColumnDef<Borrower>[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (borrower) => {
        const name = borrower?.name || 'Unknown';
        return <span>{name.charAt(0).toUpperCase() + name.slice(1)}</span>;
      },
    },
    {
      key: 'phone',
      label: 'Phone',
      sortable: true,
    },
    {
      key: 'created_at',
      label: 'Created',
      sortable: true,
      className: 'text-muted-foreground text-sm',
      render: (borrower) => (
        <span>
          {borrower?.created_at
            ? new Date(borrower.created_at).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })
            : 'N/A'}
        </span>
      ),
    },
  ];

  return (
    <GenericDataTable
      data={borrowers}
      columns={columns}
      onEdit={onEdit}
      onDelete={onDelete}
      loading={loading}
      onSort={onSort}
      sortField={sortField}
      sortOrder={sortOrder}
      emptyMessage="No borrowers found"
      getItemId={(borrower) => borrower.id}
    />
  );
}
