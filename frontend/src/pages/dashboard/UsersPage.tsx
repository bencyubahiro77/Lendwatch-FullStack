
import { UserTable } from '@/features/users/UserTable';
import { UserForm } from '@/features/users/UserForm';
import { UserFilters } from '@/features/users/UserFilters';
import { DeleteConfirmDialog } from '@/components/shared/DeleteConfirmDialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTableContainer } from '@/components/shared/DataTableContainer';
import { useAppSelector } from '@/store/hooks';
import { fetchUsers, deleteUser, updateUser, isCacheValid, invalidateCache } from '@/store/slices/usersSlice';
import { useDataManagement } from '@/hooks/useDataManagement';
import { useTableParams } from '@/hooks/useTableParams';
import { sortData, filterBySearch, filterByField, applyFilters } from '@/utils/dataUtils';
import type { User } from '@/types';

export default function UsersPage() {
  const { users, isLoading, lastFetched } = useAppSelector((state) => state.users);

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

  const roleFilter = getFilter('role') || 'all';
  const handleRoleFilterChange = (val: string) => setFilter('role', val === 'all' ? null : val);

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

  // Apply filters and sorting
  const processedUsers = applyFilters(users, [
    (data) => filterBySearch(data, search, ['full_name', 'email', 'phone_number']),
    (data) => filterByField(data, 'role', roleFilter),
  ]);

  const sortedUsers = sortData(processedUsers, sortBy, sortOrder);

  // Pagination calculation
  const totalItems = sortedUsers.length;
  const totalPages = Math.ceil(totalItems / limit);
  // Ensure current page is valid
  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
  const startIndex = (safePage - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedUsers = sortedUsers.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users Management"
        description="Manage all registered users"
        onRefresh={handleRefresh}
        isLoading={isLoading}
        itemsPerPage={limit}
        onItemsPerPageChange={setLimit}
        showCreateButton={false}
      >
        <UserFilters
          search={search}
          roleFilter={roleFilter}
          onSearchChange={setSearch}
          onRoleFilterChange={handleRoleFilterChange}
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
        <UserTable
          users={paginatedUsers}
          onEdit={handleEditClick}
          onDelete={handleDelete}
          loading={isLoading}
          onSort={handleSort}
          sortField={sortBy}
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
