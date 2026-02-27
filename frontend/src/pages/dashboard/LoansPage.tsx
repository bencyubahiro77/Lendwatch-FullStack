import { useEffect } from 'react';
import { LoanTable } from '@/features/loans/LoanTable';
import { LoanForm } from '@/features/loans/LoanForm';
import { LoanFilters } from '@/features/loans/LoanFilters';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTableContainer } from '@/components/shared/DataTableContainer';
import { ExportButton } from '@/components/shared/ExportButton';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchLoans, createLoan, updateLoan, deleteLoan, isCacheValid as isLoansCacheValid, invalidateCache as invalidateLoansCache } from '@/store/slices/loansSlice';
import { fetchBorrowers, isCacheValid as isBorrowersCacheValid } from '@/store/slices/borrowersSlice';
import { useDataManagement } from '@/hooks/useDataManagement';
import { useTableParams } from '@/hooks/useTableParams';
import { sortData, filterBySearch, filterByField, applyFilters } from '@/utils/dataUtils';
import type { Loan } from '@/types';
import type { ExportColumn } from '@/utils/exportUtils';

const LOAN_EXPORT_COLUMNS: ExportColumn<Loan>[] = [
  { header: 'Borrower', accessor: (l) => l.borrower?.name ?? '' },
  { header: 'Amount (RWF)', accessor: (l) => l.amount },
  { header: 'Total Payable', accessor: (l) => l.total_payable ?? '' },
  { header: 'Interest Rate', accessor: (l) => l.interest_rate ?? '' },
  { header: 'Status', accessor: (l) => l.status },
  { header: 'Due Date', accessor: (l) => l.due_date ?? '' },
];

export default function LoansPage() {
  const dispatch = useAppDispatch();
  const { loans, isLoading, lastFetched: loansLastFetched } = useAppSelector((state) => state.loans);
  const { borrowers, lastFetched: borrowersLastFetched } = useAppSelector((state) => state.borrowers);

  const {
    page,
    limit,
    search,
    sortBy,
    sortOrder,
    setPage,
    setLimit,
    setSearch,
    handleSort,
    getFilter,
    setFilter
  } = useTableParams({
    initialSortBy: 'created_at',
    initialSortOrder: 'desc',
    initialLimit: 10
  });

  const statusFilter = getFilter('status') || 'all';
  const handleStatusFilterChange = (val: string) => setFilter('status', val === 'all' ? null : val);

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

  // Apply filters and sorting
  const processedLoans = applyFilters(loans, [
    (data) => filterBySearch(data, search, ['borrower.name', 'amount']),
    (data) => filterByField(data, 'status', statusFilter),
  ]);

  const sortedLoans = sortData(processedLoans, sortBy, sortOrder, ['created_at', 'due_date']);

  // Pagination calculation
  const totalItems = sortedLoans.length;
  const totalPages = Math.ceil(totalItems / limit);
  // Ensure current page is valid
  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
  const startIndex = (safePage - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedLoans = sortedLoans.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Loans"
        onRefresh={handleRefresh}
        onCreateClick={handleCreateClick}
        createButtonText="Add Loan"
        isLoading={isLoading}
        itemsPerPage={limit}
        onItemsPerPageChange={setLimit}
        exportButton={
          <ExportButton
            data={sortedLoans}
            columns={LOAN_EXPORT_COLUMNS}
            filename="loans"
            pdfTitle="Loans Report — Credora"
            disabled={isLoading}
          />
        }
      >
        <LoanFilters
          search={search}
          statusFilter={statusFilter}
          onSearchChange={setSearch}
          onStatusFilterChange={handleStatusFilterChange}
        />
      </PageHeader>

      <DataTableContainer
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={limit}
        onPageChange={setPage}
        isLoading={isLoading}
      >
        <LoanTable
          loans={paginatedLoans}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          loading={isLoading}
          onSort={handleSort}
          sortField={sortBy}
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
