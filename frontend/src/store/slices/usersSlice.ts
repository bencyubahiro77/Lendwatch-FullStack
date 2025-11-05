import { createSlice } from '@reduxjs/toolkit';
import type { UsersState } from '@/types';
import { fetchUsers, deleteUser, updateUser } from '@/store/actions/usersActions';


const initialState: UsersState = {
  users: [],
  total: 0,
  isLoading: false,
  error: null,
  lastFetched: null,
};

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

// Export actions for use in components
export { fetchUsers, deleteUser, updateUser };

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    invalidateCache: (state) => {
      state.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch users
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        const data = action.payload.users || action.payload.items || action.payload;
        state.users = Array.isArray(data) ? data : [];
        state.total = action.payload.pagination?.totalCount || action.payload.total || (Array.isArray(data) ? data.length : 0);
        state.lastFetched = Date.now();
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete user
    builder
      .addCase(deleteUser.pending, (state) => {
        // Don't set isLoading here - deleteDialog handles loading state
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        // Remove the deleted user immediately
        state.users = state.users.filter((user) => user.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Update user
    builder
      .addCase(updateUser.pending, (state) => {
        // Don't set isLoading here - let the form handle its own loading state
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state) => {
        // User will be updated when fetchUsers is called after update
        state.error = null;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, invalidateCache } = usersSlice.actions;

// Helper function to check if cache is still valid
export const isCacheValid = (lastFetched: number | null): boolean => {
  if (!lastFetched) return false;
  return Date.now() - lastFetched < CACHE_DURATION;
};

export default usersSlice.reducer;
