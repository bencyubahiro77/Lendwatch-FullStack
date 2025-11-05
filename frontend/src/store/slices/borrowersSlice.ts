import { createSlice } from '@reduxjs/toolkit';
import type { BorrowersState } from '@/types';
import { fetchBorrowers, createBorrower, updateBorrower, deleteBorrower } from '@/store/actions/borrowersActions';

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
export { fetchBorrowers, createBorrower, updateBorrower, deleteBorrower };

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
        // Don't set isLoading here - let the form handle its own loading state
        state.error = null;
      })
      .addCase(createBorrower.fulfilled, (state) => {
        // Borrower will be added when fetchBorrowers is called after creation
        state.error = null;
      })
      .addCase(createBorrower.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Update borrower
    builder
      .addCase(updateBorrower.pending, (state) => {
        // Don't set isLoading here - let the form handle its own loading state
        state.error = null;
      })
      .addCase(updateBorrower.fulfilled, (state) => {
        // Borrower will be updated when fetchBorrowers is called after update
        state.error = null;
      })
      .addCase(updateBorrower.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Delete borrower
    builder
      .addCase(deleteBorrower.pending, (state) => {
        // Don't set isLoading here - deleteDialog handles loading state
        state.error = null;
      })
      .addCase(deleteBorrower.fulfilled, (state, action) => {
        // Remove the deleted borrower immediately
        state.borrowers = state.borrowers.filter((borrower) => borrower.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteBorrower.rejected, (state, action) => {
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
