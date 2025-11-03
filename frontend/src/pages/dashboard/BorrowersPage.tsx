import { useState, useEffect } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BorrowerTable } from '@/features/borrowers/BorrowerTable';
import { BorrowerForm } from '@/features/borrowers/BorrowerForm';
import { BorrowerFilters } from '@/features/borrowers/BorrowerFilters';
import { Pagination } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBorrowers, createBorrower, deleteBorrower, isCacheValid, invalidateCache } from '@/store/slices/borrowersSlice';
import { useToast } from '@/hooks/use-toast';
import type { Borrower } from '@/types';

export default function BorrowersPage() {
  const dispatch = useAppDispatch();
  const { borrowers, isLoading, lastFetched } = useAppSelector((state) => state.borrowers);
  const { toast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingBorrower, setEditingBorrower] = useState<Borrower | null>(null);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    // Only fetch if cache is invalid
    if (!isCacheValid(lastFetched)) {
      dispatch(fetchBorrowers({}));
    }
  }, [dispatch, lastFetched]);

  const handleRefresh = async () => {
    try {
      // Invalidate cache and force fresh fetch
      dispatch(invalidateCache());
      await dispatch(fetchBorrowers({})).unwrap();
      toast({
        title: "Success",
        description: "Borrowers refreshed successfully",
        variant: "success",
      });
    } catch (error: any) {
      console.error('Failed to refresh:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to refresh borrowers',
        variant: "destructive",
      });
    }
  };

  const handleCreateClick = () => {
    setEditingBorrower(null);
    setFormOpen(true);
  };

  const handleEditClick = (borrower: Borrower) => {
    setEditingBorrower(borrower);
    setFormOpen(true);
  };

  const handleFormSubmit = async (data: { name: string; phone: string }) => {
    try {
      if (editingBorrower) {
        // Update logic would go here when implemented
        toast({
          title: "Info",
          description: "Update functionality not yet implemented",
          variant: "default",
        });
      } else {
        await dispatch(createBorrower(data)).unwrap();
        toast({
          title: "Success",
          description: "Borrower created successfully",
          variant: "success",
        });
      }
      setFormOpen(false);
      setEditingBorrower(null);
    } catch (error: any) {
      console.error('Operation failed:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to create borrower',
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this borrower?')) {
      return;
    }

    try {
      await dispatch(deleteBorrower(id)).unwrap();
      toast({
        title: "Success",
        description: "Borrower deleted successfully",
        variant: "success",
      });
    } catch (error: any) {
      console.error('Failed to delete:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to delete borrower',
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

  // Filter and sort borrowers
  const filteredBorrowers = borrowers
    .filter((borrower) =>
      borrower.name.toLowerCase().includes(search.toLowerCase()) ||
      borrower.phone.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      let aValue: any = a[sortField as keyof Borrower];
      let bValue: any = b[sortField as keyof Borrower];

      if (sortField === 'created_at') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination
  const totalItems = filteredBorrowers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedBorrowers = filteredBorrowers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemsPerPage]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <h2 className="text-3xl font-bold tracking-tight">Borrowers</h2>
        <div className="flex flex-wrap items-center gap-2">
          <BorrowerFilters
            search={search}
            onSearchChange={setSearch}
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
            Add Borrower
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <BorrowerTable
          borrowers={paginatedBorrowers}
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

      <BorrowerForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingBorrower(null);
        }}
        onSubmit={handleFormSubmit}
        borrower={editingBorrower}
        loading={isLoading}
      />
    </div>
  );
}
