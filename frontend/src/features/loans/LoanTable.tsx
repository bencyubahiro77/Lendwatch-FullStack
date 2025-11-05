import type { LoanTableProps, Loan } from '@/types';
import { GenericDataTable, type ColumnDef } from '@/components/shared/GenericDataTable';


export function LoanTable({
  loans,
  onEdit,
  onDelete,
  loading = false,
  onSort,
  sortField,
  sortOrder,
}: LoanTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'overdue':
        return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'active':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      default:
        return 'bg-muted/10 text-muted-foreground border-border';
    }
  };

  const columns: ColumnDef<Loan>[] = [
    {
      key: 'borrower',
      label: 'Borrower',
      sortable: true,
      render: (loan) => {
        const name = loan?.borrower?.name || 'Unknown';
        if (name === 'Unknown') return <span>Unknown</span>;
        return <span>{name.charAt(0).toUpperCase() + name.slice(1)}</span>;
      },
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (loan) => <span>${loan.amount.toLocaleString()}</span>,
    },
    {
      key: 'due_date',
      label: 'Due Date',
      sortable: true,
      className: 'text-muted-foreground text-sm',
      render: (loan) => (
        <span>
          {loan.due_date
            ? new Date(loan.due_date).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : 'N/A'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (loan) => (
        <span
          className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(
            loan.status
          )}`}
        >
          {loan.status.toUpperCase()}
        </span>
      ),
    },
  ];

  return (
    <GenericDataTable
      data={loans}
      columns={columns}
      onEdit={onEdit}
      onDelete={onDelete}
      loading={loading}
      onSort={onSort}
      sortField={sortField}
      sortOrder={sortOrder}
      emptyMessage="No loans found"
      getItemId={(loan) => loan.id}
    />
  );
}
