import { useState } from 'react';
import { BorrowerTable } from '@/features/borrowers/BorrowerTable';
import { BorrowerForm } from '@/features/borrowers/BorrowerForm';
import { BorrowerFilters } from '@/features/borrowers/BorrowerFilters';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTableContainer } from '@/components/shared/DataTableContainer';
import { useAppSelector } from '@/store/hooks';
import { fetchBorrowers, createBorrower, updateBorrower, deleteBorrower, isCacheValid, invalidateCache } from '@/store/slices/borrowersSlice';
import { useDataManagement } from '@/hooks/useDataManagement';
import { usePagination } from '@/hooks/usePagination';
import { useSort } from '@/hooks/useSort';
import { sortData, filterBySearch } from '@/utils/dataUtils';
import type { Borrower } from '@/types';

export default function BorrowersPage() {
  const { borrowers, isLoading, lastFetched } = useAppSelector((state) => state.borrowers);
  
  // Local state for filters
  const [search, setSearch] = useState('');

  // Custom hooks for data management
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

  // Sorting hook
  const { sortField, sortOrder, handleSort } = useSort('created_at', 'desc');

  // Apply filters and sorting
  const filteredBorrowers = filterBySearch(borrowers, search, ['name', 'phone']);
  const sortedBorrowers = sortData(filteredBorrowers, sortField, sortOrder);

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
    totalItems: sortedBorrowers.length,
    dependencies: [search],
  });

  const paginatedBorrowers = sortedBorrowers.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Borrowers"
        onRefresh={handleRefresh}
        onCreateClick={handleCreateClick}
        createButtonText="Add Borrower"
        isLoading={isLoading}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
      >
        <BorrowerFilters
          search={search}
          onSearchChange={setSearch}
        />
      </PageHeader>

      <DataTableContainer
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={sortedBorrowers.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        isLoading={isLoading}
      >
        <BorrowerTable
          borrowers={paginatedBorrowers}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          loading={isLoading}
          onSort={handleSort}
          sortField={sortField}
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
