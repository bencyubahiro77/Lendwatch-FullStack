import { createSlice } from "@reduxjs/toolkit";
import type { BorrowerState } from "../../types/borrower.types";
import { fetchBorrowers, createBorrower, updateBorrower, deleteBorrower } from "../actions/borrowerActions";

const initialState: BorrowerState = {
  items: [],
  pagination: null,
  isLoading: false,
  isLoadingMore: false,
  isRefreshing: false,
  isSaving: false,
  isDeleting: null,
  error: null,
  search: "",
};

const borrowerSlice = createSlice({
  name: "borrowers",
  initialState,
  reducers: {
    setSearch: (state, action) => {
      state.search = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Fetch ─────────────────────────────────────────────────────────────────
    builder
      .addCase(fetchBorrowers.pending, (state, action) => {
        const page = action.meta.arg?.page ?? 1;
        if (page === 1 && state.items.length === 0) state.isLoading = true;
        else if (page === 1) state.isRefreshing = true;
        else state.isLoadingMore = true;
        state.error = null;
      })
      .addCase(fetchBorrowers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.isLoadingMore = false;
        const { data, isFirstPage } = action.payload;
        state.pagination = data.pagination;
        if (isFirstPage) {
          state.items = data.borrowers;
        } else {
          state.items = [...state.items, ...data.borrowers];
        }
      })
      .addCase(fetchBorrowers.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.isLoadingMore = false;
        state.error = action.payload as string;
      });

    // ── Create ────────────────────────────────────────────────────────────────
    builder
      .addCase(createBorrower.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(createBorrower.fulfilled, (state, action) => {
        state.isSaving = false;
        state.items.unshift(action.payload);
        if (state.pagination) state.pagination.totalCount += 1;
      })
      .addCase(createBorrower.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload as string;
      });

    // ── Update ────────────────────────────────────────────────────────────────
    builder
      .addCase(updateBorrower.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(updateBorrower.fulfilled, (state, action) => {
        state.isSaving = false;
        const idx = state.items.findIndex((b) => b.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateBorrower.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload as string;
      });

    // ── Delete ────────────────────────────────────────────────────────────────
    builder
      .addCase(deleteBorrower.pending, (state, action) => {
        state.isDeleting = action.meta.arg;
        state.error = null;
      })
      .addCase(deleteBorrower.fulfilled, (state, action) => {
        state.isDeleting = null;
        state.items = state.items.filter((b) => b.id !== action.payload);
        if (state.pagination) state.pagination.totalCount = Math.max(0, state.pagination.totalCount - 1);
      })
      .addCase(deleteBorrower.rejected, (state, action) => {
        state.isDeleting = null;
        state.error = action.payload as string;
      });
  },
});

export const { setSearch, clearError } = borrowerSlice.actions;
export default borrowerSlice.reducer;
