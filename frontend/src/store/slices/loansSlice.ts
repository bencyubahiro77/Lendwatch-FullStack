import { createSlice } from '@reduxjs/toolkit';
import type { LoansState } from '@/types';
import { fetchLoans, createLoan } from '@/store/actions/loansActions';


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
export { fetchLoans, createLoan };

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
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createLoan.fulfilled, (state, action) => {
        state.isLoading = false;
        state.loans.unshift(action.payload);
        state.total += 1;
      })
      .addCase(createLoan.rejected, (state, action) => {
        state.isLoading = false;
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
