import type { LoanTableProps, Loan } from '@/types';
import { GenericDataTable, type ColumnDef } from '@/components/shared/GenericDataTable';
import { getStatusColor } from '@/utils/color';


export function LoanTable({
  loans,
  onEdit,
  onDelete,
  loading = false,
  onSort,
  sortField,
  sortOrder,
}: LoanTableProps) {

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
      label: 'Principal',
      sortable: true,
      render: (loan) => <span>RWF {loan.amount}</span>,
    },
    {
      key: 'rate',
      label: 'Interest Rate',
      sortable: true,
      render: (loan) => <span>{loan.interest_rate}%</span>,
    },
    {
      key:'total_payable',
      label:'Total Payable',
      sortable:true,
      render:(loan)=> <span>RWF {loan.total_payable}</span>,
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
      disableRowActions={(loan) => loan.status === 'paid'}
    />
  );
}
