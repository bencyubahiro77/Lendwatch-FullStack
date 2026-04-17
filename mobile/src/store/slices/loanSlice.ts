import { createSlice } from "@reduxjs/toolkit";
import type { LoanState } from "../../types/loan.types";
import { fetchLoans, createLoan, updateLoan, deleteLoan } from "../actions/loanActions";

const initialState: LoanState = {
  items: [],
  pagination: null,
  isLoading: false,
  isLoadingMore: false,
  isRefreshing: false,
  isSaving: false,
  isDeleting: null,
  error: null,
  search: "",
  filterStatus: "all",
};

const loanSlice = createSlice({
  name: "loans",
  initialState,
  reducers: {
    setSearch: (state, action) => { state.search = action.payload; },
    setFilterStatus: (state, action) => { state.filterStatus = action.payload; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // ── Fetch ─────────────────────────────────────────────────────────────────
    builder
      .addCase(fetchLoans.pending, (state, action) => {
        const page = action.meta.arg?.page ?? 1;
        if (page === 1 && state.items.length === 0) state.isLoading = true;
        else if (page === 1) state.isRefreshing = true;
        else state.isLoadingMore = true;
        state.error = null;
      })
      .addCase(fetchLoans.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.isLoadingMore = false;
        const { data, isFirstPage } = action.payload;
        state.pagination = data.pagination;
        state.items = isFirstPage ? data.loans : [...state.items, ...data.loans];
      })
      .addCase(fetchLoans.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.isLoadingMore = false;
        state.error = action.payload as string;
      });

    // ── Create ────────────────────────────────────────────────────────────────
    builder
      .addCase(createLoan.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(createLoan.fulfilled, (state, action) => {
        state.isSaving = false;
        state.items.unshift(action.payload);
        if (state.pagination) state.pagination.totalCount += 1;
      })
      .addCase(createLoan.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload as string;
      });

    // ── Update ────────────────────────────────────────────────────────────────
    builder
      .addCase(updateLoan.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(updateLoan.fulfilled, (state, action) => {
        state.isSaving = false;
        const idx = state.items.findIndex((l) => l.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateLoan.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload as string;
      });

    // ── Delete ────────────────────────────────────────────────────────────────
    builder
      .addCase(deleteLoan.pending, (state, action) => {
        state.isDeleting = action.meta.arg;
        state.error = null;
      })
      .addCase(deleteLoan.fulfilled, (state, action) => {
        state.isDeleting = null;
        state.items = state.items.filter((l) => l.id !== action.payload);
        if (state.pagination) state.pagination.totalCount = Math.max(0, state.pagination.totalCount - 1);
      })
      .addCase(deleteLoan.rejected, (state, action) => {
        state.isDeleting = null;
        state.error = action.payload as string;
      });
  },
});

export const { setSearch, setFilterStatus, clearError } = loanSlice.actions;
export default loanSlice.reducer;
