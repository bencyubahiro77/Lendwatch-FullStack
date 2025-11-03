import type { Loan } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, ArrowUpDown } from 'lucide-react';

interface LoanTableProps {
  loans: Loan[];
  onEdit: (loan: Loan) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  onSort?: (field: string) => void;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export function LoanTable({
  loans,
  onEdit,
  onDelete,
  loading = false,
  onSort,
  sortField,
  sortOrder,
}: LoanTableProps) {
  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    return <ArrowUpDown className={`h-4 w-4 ml-1 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />;
  };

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

  if (loading) {
    return (
      <div className="rounded-lg border border-border bg-card">
        <div className="p-12 text-center text-muted-foreground">
          <div className="flex items-center justify-center gap-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
            Loading...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
          <TableHeader>
            <TableRow className="bg-[hsl(var(--table-header))] dark:bg-[#0d1b2a] border-b border-border hover:bg-[hsl(var(--table-header))]">
              <TableHead className="text-muted-foreground font-medium">
                <Button
                  variant="ghost"
                  onClick={() => onSort?.('borrower')}
                  className="font-medium hover:text-foreground -ml-4"
                >
                  Borrower {getSortIcon('borrower')}
                </Button>
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                <Button
                  variant="ghost"
                  onClick={() => onSort?.('amount')}
                  className="font-medium hover:text-foreground -ml-4"
                >
                  Amount {getSortIcon('amount')}
                </Button>
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                <Button
                  variant="ghost"
                  onClick={() => onSort?.('due_date')}
                  className="font-medium hover:text-foreground -ml-4"
                >
                  Due Date {getSortIcon('due_date')}
                </Button>
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                <Button
                  variant="ghost"
                  onClick={() => onSort?.('status')}
                  className="font-medium hover:text-foreground -ml-4"
                >
                  Status {getSortIcon('status')}
                </Button>
              </TableHead>
              <TableHead className="text-right text-muted-foreground font-medium">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                  No loans found
                </TableCell>
              </TableRow>
            ) : (
              loans.map((loan) => (
                <TableRow key={loan.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <TableCell className="text-foreground">
                    {loan.borrower ? loan.borrower.name.charAt(0).toUpperCase() + loan.borrower.name.slice(1) : 'Unknown'}
                  </TableCell>
                  <TableCell className="text-foreground">
                    ${loan.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {loan.due_date ? new Date(loan.due_date).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    }) : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(loan.status)}`}>
                      {loan.status.toUpperCase()}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(loan)}
                        className="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary"
                        title="Edit loan"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(loan.id)}
                        className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                        title="Delete loan"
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
    </div>
  );
}
