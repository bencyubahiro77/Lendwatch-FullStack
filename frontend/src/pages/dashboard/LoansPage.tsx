import { useState, useEffect } from 'react';
import { LoanTable } from '@/features/loans/LoanTable';
import { LoanForm } from '@/features/loans/LoanForm';
import { LoanFilters } from '@/features/loans/LoanFilters';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTableContainer } from '@/components/shared/DataTableContainer';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLoans, createLoan, updateLoan, deleteLoan, isCacheValid as isLoansCacheValid, invalidateCache as invalidateLoansCache } from '@/store/slices/loansSlice';
import { fetchBorrowers, isCacheValid as isBorrowersCacheValid } from '@/store/slices/borrowersSlice';
import { useDataManagement } from '@/hooks/useDataManagement';
import { usePagination } from '@/hooks/usePagination';
import { useSort } from '@/hooks/useSort';
import { sortData, filterBySearch, filterByField, applyFilters } from '@/utils/dataUtils';
import type { Loan } from '@/types';

export default function LoansPage() {
  const dispatch = useAppDispatch();
  const { loans, isLoading, lastFetched: loansLastFetched } = useAppSelector((state) => state.loans);
  const { borrowers, lastFetched: borrowersLastFetched } = useAppSelector((state) => state.borrowers);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch borrowers if needed (for dropdown in form)
  useEffect(() => {
    if (!isBorrowersCacheValid(borrowersLastFetched)) {
      dispatch(fetchBorrowers({}));
    }
  }, [dispatch, borrowersLastFetched]);

  const {
    formOpen,
    editingItem: editingLoan,
    setFormOpen,
    setEditingItem: setEditingLoan,
    handleRefresh,
    handleCreateClick,
    handleEditClick,
    handleDelete,
    handleFormSubmit,
    deleteDialogOpen,
    setDeleteDialogOpen,
    confirmDelete,
    isDeleting,
    isSubmitting,
  } = useDataManagement<Loan>({
    fetchAction: fetchLoans,
    createAction: createLoan,
    updateAction: updateLoan,
    deleteAction: deleteLoan,
    isCacheValid: isLoansCacheValid,
    invalidateCache: invalidateLoansCache,
    lastFetched: loansLastFetched,
    entityName: 'loan',
  });

  // Sorting hook
  const { sortField, sortOrder, handleSort } = useSort('created_at', 'desc');

  // Apply filters and sorting
  const processedLoans = applyFilters(loans, [
    (data) => filterBySearch(data, search, ['borrower.name', 'amount']),
    (data) => filterByField(data, 'status', statusFilter),
  ]);
  
  const sortedLoans = sortData(processedLoans, sortField, sortOrder, ['created_at', 'due_date']);

  // Pagination hook
  const {
    currentPage,
    itemsPerPage,
    totalPages,
    startIndex,
    endIndex,
    setCurrentPage,
    setItemsPerPage,
  } = usePagination({
    totalItems: sortedLoans.length,
    dependencies: [search, statusFilter],
  });

  const paginatedLoans = sortedLoans.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loans"
        onRefresh={handleRefresh}
        onCreateClick={handleCreateClick}
        createButtonText="Add Loan"
        isLoading={isLoading}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
      >
        <LoanFilters
          search={search}
          statusFilter={statusFilter}
          onSearchChange={setSearch}
          onStatusFilterChange={setStatusFilter}
        />
      </PageHeader>

      <DataTableContainer
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={sortedLoans.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        isLoading={isLoading}
      >
        <LoanTable
          loans={paginatedLoans}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          loading={isLoading}
          onSort={handleSort}
          sortField={sortField}
          sortOrder={sortOrder}
        />
      </DataTableContainer>

      <LoanForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingLoan(null);
        }}
        onSubmit={handleFormSubmit}
        loan={editingLoan}
        borrowers={borrowers}
        loading={isSubmitting}
      />
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Loan"
        description="Are you sure you want to delete this loan? This action cannot be undone."
        isLoading={isDeleting}
      />
    </div>
  );
}
