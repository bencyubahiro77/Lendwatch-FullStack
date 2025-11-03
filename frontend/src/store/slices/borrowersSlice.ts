import { createSlice } from '@reduxjs/toolkit';
import type { BorrowersState } from '@/types';
import { fetchBorrowers, createBorrower, deleteBorrower } from '@/store/actions/borrowersActions';

const initialState: BorrowersState = {
  borrowers: [],
  total: 0,
  isLoading: false,
  error: null,
  lastFetched: null,
};

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

// Export actions for use in components
export { fetchBorrowers, createBorrower, deleteBorrower };

const borrowersSlice = createSlice({
  name: 'borrowers',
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
    // Fetch borrowers
    builder
      .addCase(fetchBorrowers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBorrowers.fulfilled, (state, action) => {
        state.isLoading = false;
        const data = action.payload.borrowers || action.payload.items || action.payload;
        state.borrowers = Array.isArray(data) ? data : [];
        state.total = action.payload.pagination?.totalCount || action.payload.total || (Array.isArray(data) ? data.length : 0);
        state.lastFetched = Date.now();
      })
      .addCase(fetchBorrowers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create borrower
    builder
      .addCase(createBorrower.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBorrower.fulfilled, (state, action) => {
        state.isLoading = false;
        state.borrowers.unshift(action.payload);
        state.total += 1;
      })
      .addCase(createBorrower.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete borrower
    builder
      .addCase(deleteBorrower.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteBorrower.fulfilled, (state, action) => {
        state.isLoading = false;
        state.borrowers = state.borrowers.filter((b) => b.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteBorrower.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, invalidateCache } = borrowersSlice.actions;

// Helper function to check if cache is still valid
export const isCacheValid = (lastFetched: number | null): boolean => {
  if (!lastFetched) return false;
  return Date.now() - lastFetched < CACHE_DURATION;
};

export default borrowersSlice.reducer;
