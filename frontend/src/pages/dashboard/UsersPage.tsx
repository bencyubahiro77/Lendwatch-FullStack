import { useState } from 'react';
import { UserTable } from '@/features/users/UserTable';
import { UserForm } from '@/features/users/UserForm';
import { UserFilters } from '@/features/users/UserFilters';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTableContainer } from '@/components/shared/DataTableContainer';
import { useAppSelector } from '@/store/hooks';
import { fetchUsers, deleteUser, updateUser, isCacheValid, invalidateCache } from '@/store/slices/usersSlice';
import { useDataManagement } from '@/hooks/useDataManagement';
import { usePagination } from '@/hooks/usePagination';
import { useSort } from '@/hooks/useSort';
import { sortData, filterBySearch, filterByField, applyFilters } from '@/utils/dataUtils';
import type { User } from '@/types';

export default function UsersPage() {
  const { users, isLoading, lastFetched } = useAppSelector((state) => state.users);
  
  // Local state for filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Custom hooks for data management
  const {
    formOpen,
    editingItem: editingUser,
    setFormOpen,
    setEditingItem: setEditingUser,
    handleRefresh,
    handleEditClick,
    handleDelete,
    handleFormSubmit,
    deleteDialogOpen,
    setDeleteDialogOpen,
    confirmDelete,
    isDeleting,
    isSubmitting,
  } = useDataManagement<User>({
    fetchAction: fetchUsers,
    deleteAction: deleteUser,
    updateAction: updateUser,
    isCacheValid,
    invalidateCache,
    lastFetched,
    entityName: 'user',
  });

  // Sorting hook
  const { sortField, sortOrder, handleSort } = useSort('created_at', 'desc');

  // Apply filters and sorting
  const processedUsers = applyFilters(users, [
    (data) => filterBySearch(data, search, ['full_name', 'email', 'phone_number']),
    (data) => filterByField(data, 'role', roleFilter),
  ]);
  
  const sortedUsers = sortData(processedUsers, sortField, sortOrder);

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
    totalItems: sortedUsers.length,
    dependencies: [search, roleFilter],
  });

  const paginatedUsers = sortedUsers.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users Management"
        description="Manage all registered users"
        onRefresh={handleRefresh}
        isLoading={isLoading}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={setItemsPerPage}
        showCreateButton={false}
      >
        <UserFilters
          search={search}
          roleFilter={roleFilter}
          onSearchChange={setSearch}
          onRoleFilterChange={setRoleFilter}
        />
      </PageHeader>

      <DataTableContainer
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={sortedUsers.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        isLoading={isLoading}
      >
        <UserTable
          users={paginatedUsers}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          loading={isLoading}
          onSort={handleSort}
          sortField={sortField}
          sortOrder={sortOrder}
        />
      </DataTableContainer>

      <UserForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleFormSubmit}
        user={editingUser}
        loading={isSubmitting}
      />
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={confirmDelete}
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone."
        isLoading={isDeleting}
      />
    </div>
  );
}
