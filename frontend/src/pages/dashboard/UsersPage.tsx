import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserTable } from '@/features/users/UserTable';
import { UserForm } from '@/features/users/UserForm';
import { UserFilters } from '@/features/users/UserFilters';
import { Pagination } from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchUsers, deleteUser, updateUser, isCacheValid, invalidateCache } from '@/store/slices/usersSlice';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/types';

export default function UsersPage() {
  const dispatch = useAppDispatch();
  const { users, isLoading, lastFetched } = useAppSelector((state) => state.users);
  const { toast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortField, setSortField] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    // Only fetch if cache is invalid (older than 5 minutes or doesn't exist)
    if (!isCacheValid(lastFetched)) {
      dispatch(fetchUsers({}));
    }
  }, [dispatch, lastFetched]);

  const handleRefresh = async () => {
    try {
      // Invalidate cache and force fresh fetch
      dispatch(invalidateCache());
      await dispatch(fetchUsers({})).unwrap();
      toast({
        title: "Success",
        description: "Users refreshed successfully",
        variant: "success",
      });
    } catch (error: any) {
      console.error('Failed to refresh:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to refresh users',
        variant: "destructive",
      });
    }
  };

  const handleEditClick = (user: User) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const handleFormSubmit = async (data: { full_name: string; email: string;}) => {
    try {
      if (editingUser) {
        await dispatch(updateUser({ id: editingUser.id, userData: data })).unwrap();
        toast({
          title: "Success",
          description: "User updated successfully",
          variant: "success",
        });
      } else {
        // Create logic would go here when implemented
        toast({
          title: "Info",
          description: "Create functionality not yet implemented",
          variant: "default",
        });
      }
      setFormOpen(false);
      setEditingUser(null);
    } catch (error: any) {
      console.error('Operation failed:', error);
      toast({
        title: "Error",
        description: error.message || 'Operation failed',
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await dispatch(deleteUser(id)).unwrap();
      toast({
        title: "Success",
        description: "User deleted successfully",
        variant: "success",
      });
    } catch (error: any) {
      console.error('Failed to delete:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to delete user',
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

  // Filter and sort users
  const filteredUsers = users
    .filter((user) => {
      const matchesSearch =
        user.full_name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase()) ||
        user.phone_number?.toLowerCase().includes(search.toLowerCase());
      
      const matchesRole =
        roleFilter === 'all' ||
        user.role === roleFilter;
      
      return matchesSearch && matchesRole;
    })
    .sort((a, b) => {
      let aValue: any = a[sortField as keyof User];
      let bValue: any = b[sortField as keyof User];

      if (sortField === 'created_at') {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, itemsPerPage]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Users Management</h2>
          <p className="text-sm text-muted-foreground">Manage all registered users</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <UserFilters
            search={search}
            roleFilter={roleFilter}
            onSearchChange={setSearch}
            onRoleFilterChange={setRoleFilter}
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
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <UserTable
          users={paginatedUsers}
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

      <UserForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingUser(null);
        }}
        onSubmit={handleFormSubmit}
        user={editingUser}
        loading={isLoading}
      />
    </div>
  );
}
