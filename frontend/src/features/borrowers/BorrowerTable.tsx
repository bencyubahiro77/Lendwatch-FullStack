import type { Borrower } from '@/types';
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

interface BorrowerTableProps {
  borrowers: Borrower[];
  onEdit: (borrower: Borrower) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  onSort?: (field: string) => void;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
}

export function BorrowerTable({
  borrowers,
  onEdit,
  onDelete,
  loading = false,
  onSort,
  sortField,
  sortOrder,
}: BorrowerTableProps) {
  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    return <ArrowUpDown className={`h-4 w-4 ml-1 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />;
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
                  onClick={() => onSort?.('name')}
                  className="font-medium hover:text-foreground -ml-4"
                >
                  Name {getSortIcon('name')}
                </Button>
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                <Button
                  variant="ghost"
                  onClick={() => onSort?.('phone')}
                  className="font-medium hover:text-foreground -ml-4"
                >
                  Phone {getSortIcon('phone')}
                </Button>
              </TableHead>
              <TableHead className="text-muted-foreground font-medium">
                <Button
                  variant="ghost"
                  onClick={() => onSort?.('created_at')}
                  className="font-medium hover:text-foreground -ml-4"
                >
                  Created {getSortIcon('created_at')}
                </Button>
              </TableHead>
              <TableHead className="text-right text-muted-foreground font-medium">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {borrowers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                  No borrowers found
                </TableCell>
              </TableRow>
            ) : (
              borrowers.map((borrower) => (
                <TableRow key={borrower.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <TableCell className="text-foreground">{borrower.name.charAt(0).toUpperCase() + borrower.name.slice(1)}</TableCell>
                  <TableCell className="text-foreground">{borrower.phone}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(borrower.created_at).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(borrower)}
                        className="h-8 w-8 p-0 hover:bg-primary/10 hover:text-primary"
                        title="Edit borrower"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(borrower.id)}
                        className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                        title="Delete borrower"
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
