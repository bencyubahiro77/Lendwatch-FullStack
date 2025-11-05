import { createSlice } from '@reduxjs/toolkit';
import type { LoansState } from '@/types';
import { fetchLoans, createLoan, updateLoan, deleteLoan } from '@/store/actions/loansActions';


const initialState: LoansState = {
  loans: [],
  total: 0,
  isLoading: false,
  error: null,
  lastFetched: null,
};

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

// Export actions for use in components
export { fetchLoans, createLoan, updateLoan, deleteLoan };

const loansSlice = createSlice({
  name: 'loans',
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
    // Fetch loans
    builder
      .addCase(fetchLoans.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLoans.fulfilled, (state, action) => {
        state.isLoading = false;
        const data = action.payload.loans || action.payload.items || action.payload;
        state.loans = Array.isArray(data) ? data : [];
        state.total = action.payload.pagination?.totalCount || action.payload.total || (Array.isArray(data) ? data.length : 0);
        state.lastFetched = Date.now();
      })
      .addCase(fetchLoans.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create loan
    builder
      .addCase(createLoan.pending, (state) => {
        // Don't set isLoading here - let the form handle its own loading state
        state.error = null;
      })
      .addCase(createLoan.fulfilled, (state) => {
        // Loan will be added when fetchLoans is called after creation
        state.error = null;
      })
      .addCase(createLoan.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Update loan
    builder
      .addCase(updateLoan.pending, (state) => {
        // Don't set isLoading here - let the form handle its own loading state
        state.error = null;
      })
      .addCase(updateLoan.fulfilled, (state) => {
        // Loan will be updated when fetchLoans is called after update
        state.error = null;
      })
      .addCase(updateLoan.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Delete loan
    builder
      .addCase(deleteLoan.pending, (state) => {
        // Don't set isLoading here - deleteDialog handles loading state
        state.error = null;
      })
      .addCase(deleteLoan.fulfilled, (state, action) => {
        // Remove the deleted loan immediately
        state.loans = state.loans.filter((loan) => loan.id !== action.payload);
        state.total -= 1;
      })
      .addCase(deleteLoan.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, invalidateCache } = loansSlice.actions;

// Helper function to check if cache is still valid
export const isCacheValid = (lastFetched: number | null): boolean => {
  if (!lastFetched) return false;
  return Date.now() - lastFetched < CACHE_DURATION;
};

export default loansSlice.reducer;
