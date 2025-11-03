import { useState, useEffect } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoanTable } from '@/features/loans/LoanTable';
import { LoanForm } from '@/features/loans/LoanForm';
import { LoanFilters } from '@/features/loans/LoanFilters';
import { Pagination } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLoans, createLoan, isCacheValid as isLoansCacheValid, invalidateCache as invalidateLoansCache } from '@/store/slices/loansSlice';
import { fetchBorrowers, isCacheValid as isBorrowersCacheValid } from '@/store/slices/borrowersSlice';
import { useToast } from '@/hooks/use-toast';
import type { Loan } from '@/types';

export default function LoansPage() {
  const dispatch = useAppDispatch();
  const { loans, isLoading, lastFetched: loansLastFetched } = useAppSelector((state) => state.loans);
  const { borrowers, lastFetched: borrowersLastFetched } = useAppSelector((state) => state.borrowers);
  const { toast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    // Only fetch if cache is invalid
    if (!isLoansCacheValid(loansLastFetched)) {
      dispatch(fetchLoans({}));
    }
    // Also fetch borrowers if needed (for dropdown)
    if (!isBorrowersCacheValid(borrowersLastFetched)) {
      dispatch(fetchBorrowers({}));
    }
  }, [dispatch, loansLastFetched, borrowersLastFetched]);

  const handleRefresh = async () => {
    try {
      // Invalidate cache and force fresh fetch
      dispatch(invalidateLoansCache());
      await dispatch(fetchLoans({})).unwrap();
      toast({
        title: "Success",
        description: "Loans refreshed successfully",
        variant: "success",
      });
    } catch (error: any) {
      console.error('Failed to refresh:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to refresh loans',
        variant: "destructive",
      });
    }
  };

  const handleCreateClick = () => {
    setEditingLoan(null);
    setFormOpen(true);
  };

  const handleEditClick = (loan: Loan) => {
    setEditingLoan(loan);
    setFormOpen(true);
  };

  const handleFormSubmit = async (data: { borrower_id: string; amount: number; due_date?: string; status: 'pending' | 'active' | 'paid' | 'overdue' }) => {
    try {
      if (editingLoan) {
        // Update logic would go here when implemented
        toast({
          title: "Info",
          description: "Update functionality not yet implemented",
          variant: "default",
        });
      } else {
        await dispatch(createLoan(data)).unwrap();
        toast({
          title: "Success",
          description: "Loan created successfully",
          variant: "success",
        });
        // Invalidate cache and refresh to show new loan
        dispatch(invalidateLoansCache());
        await dispatch(fetchLoans({})).unwrap();
      }
      setFormOpen(false);
      setEditingLoan(null);
    } catch (error: any) {
      console.error('Operation failed:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to create loan',
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (_id: string) => {
    if (!confirm('Are you sure you want to delete this loan?')) {
      return;
    }

    try {
      // Delete logic would go here when implemented
      toast({
        title: "Info",
        description: "Delete functionality not yet implemented",
        variant: "default",
      });
    } catch (error: any) {
      console.error('Failed to delete:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to delete loan',
        variant: "destructive",
      });
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Filter and sort loans
  const filteredLoans = loans
    .filter((loan) => {
      const matchesSearch =
        loan.borrower?.name.toLowerCase().includes(search.toLowerCase()) ||
        loan.amount.toString().includes(search);
      const matchesStatus = statusFilter === 'all' || loan.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let aValue: any = a[sortField as keyof Loan];
      let bValue: any = b[sortField as keyof Loan];

      if (sortField === 'borrower') {
        aValue = a.borrower?.name || '';
        bValue = b.borrower?.name || '';
      }

      if (sortField === 'created_at' || sortField === 'due_date') {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination
  const totalItems = filteredLoans.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedLoans = filteredLoans.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, itemsPerPage]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight">Loans</h2>
        <div className="flex flex-wrap items-center gap-2">
          <LoanFilters
            search={search}
            statusFilter={statusFilter}
            onSearchChange={setSearch}
            onStatusFilterChange={setStatusFilter}
          />
          <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(Number(value))}>
            <SelectTrigger className="w-[70px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleCreateClick} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Loan
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <LoanTable
          loans={paginatedLoans}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          loading={isLoading}
          onSort={handleSort}
          sortField={sortField}
          sortOrder={sortOrder}
        />
        {!isLoading && totalItems > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      <LoanForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingLoan(null);
        }}
        onSubmit={handleFormSubmit}
        loan={editingLoan}
        borrowers={borrowers}
        loading={isLoading}
      />
    </div>
  );
}
