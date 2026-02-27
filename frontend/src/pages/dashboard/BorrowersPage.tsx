import { BorrowerTable } from '@/features/borrowers/BorrowerTable';
import { BorrowerForm } from '@/features/borrowers/BorrowerForm';
import { BorrowerFilters } from '@/features/borrowers/BorrowerFilters';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTableContainer } from '@/components/shared/DataTableContainer';
import { ExportButton } from '@/components/shared/ExportButton';
import { useAppSelector } from '@/store/hooks';
import { fetchBorrowers, createBorrower, updateBorrower, deleteBorrower, isCacheValid, invalidateCache } from '@/store/slices/borrowersSlice';
import { useDataManagement } from '@/hooks/useDataManagement';
import { useTableParams } from '@/hooks/useTableParams';
import { sortData, filterBySearch } from '@/utils/dataUtils';
import type { Borrower } from '@/types';
import type { ExportColumn } from '@/utils/exportUtils';

const BORROWER_EXPORT_COLUMNS: ExportColumn<Borrower>[] = [
  { header: 'Name', accessor: (b) => b.name },
  { header: 'Phone', accessor: (b) => b.phone },
  { header: 'Created At', accessor: (b) => new Date(b.created_at).toLocaleDateString() },
];

export default function BorrowersPage() {
  const { borrowers, isLoading, lastFetched } = useAppSelector((state) => state.borrowers);

  const {
    page,
    limit,
    search,
    sortBy,
    sortOrder,
    setPage,
    setLimit,
    setSearch,
    handleSort
  } = useTableParams({
    initialSortBy: 'created_at',
    initialSortOrder: 'desc',
    initialLimit: 10
  });

  const {
    formOpen,
    editingItem: editingBorrower,
    setFormOpen,
    setEditingItem: setEditingBorrower,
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
  } = useDataManagement<Borrower>({
    fetchAction: fetchBorrowers,
    createAction: createBorrower,
    updateAction: updateBorrower,
    deleteAction: deleteBorrower,
    isCacheValid,
    invalidateCache,
    lastFetched,
    entityName: 'borrower',
  });

  // Apply filters and sorting
  const filteredBorrowers = filterBySearch(borrowers, search, ['name', 'phone']);
  const sortedBorrowers = sortData(filteredBorrowers, sortBy, sortOrder);

  // Pagination calculation
  const totalItems = sortedBorrowers.length;
  const totalPages = Math.ceil(totalItems / limit);
  // Ensure current page is valid
  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
  const startIndex = (safePage - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedBorrowers = sortedBorrowers.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Borrowers"
        onRefresh={handleRefresh}
        onCreateClick={handleCreateClick}
        createButtonText="Add Borrower"
        isLoading={isLoading}
        itemsPerPage={limit}
        onItemsPerPageChange={setLimit}
        exportButton={
          <ExportButton
            data={sortedBorrowers}
            columns={BORROWER_EXPORT_COLUMNS}
            filename="borrowers"
            pdfTitle="Borrowers Report — Credora"
            disabled={isLoading}
          />
        }
      >
        <BorrowerFilters
          search={search}
          onSearchChange={setSearch}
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
        <BorrowerTable
          borrowers={paginatedBorrowers}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          loading={isLoading}
          onSort={handleSort}
          sortField={sortBy}
          sortOrder={sortOrder}
        />
      </DataTableContainer>

      <BorrowerForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingBorrower(null);
        }}
        onSubmit={handleFormSubmit}
        borrower={editingBorrower}
        loading={isSubmitting}
      />
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete Borrower"
        description="Are you sure you want to delete this borrower? This action cannot be undone and will affect all related loans."
        isLoading={isDeleting}
      />
    </div>
  );
}
