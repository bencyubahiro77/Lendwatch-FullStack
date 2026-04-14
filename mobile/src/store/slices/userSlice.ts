import { createSlice } from "@reduxjs/toolkit";
import type { UserState } from "../../types/user.types";
import { fetchUsers, createUser, updateUser, deleteUser } from "../actions/userActions";

const initialState: UserState = {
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

const userSlice = createSlice({
  name: "users",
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
      .addCase(fetchUsers.pending, (state, action) => {
        const page = action.meta.arg?.page ?? 1;
        if (page === 1 && state.items.length === 0) state.isLoading = true;
        else if (page === 1) state.isRefreshing = true;
        else state.isLoadingMore = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.isLoadingMore = false;
        const { data, isFirstPage } = action.payload;
        state.pagination = data.pagination;
        if (isFirstPage) {
          state.items = data.users;
        } else {
          state.items = [...state.items, ...data.users];
        }
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.isLoadingMore = false;
        state.error = action.payload as string;
      });

    // ── Create ────────────────────────────────────────────────────────────────
    builder
      .addCase(createUser.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(createUser.fulfilled, (state, action) => {
        state.isSaving = false;
        state.items.unshift(action.payload);
        if (state.pagination) state.pagination.totalCount += 1;
      })
      .addCase(createUser.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload as string;
      });

    // ── Update ────────────────────────────────────────────────────────────────
    builder
      .addCase(updateUser.pending, (state) => { state.isSaving = true; state.error = null; })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.isSaving = false;
        const { id, full_name, phone_number } = action.payload;
        const idx = state.items.findIndex((u) => u.id === id);
        if (idx !== -1) {
          if (full_name) state.items[idx].full_name = full_name;
          if (phone_number) state.items[idx].phone_number = phone_number;
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload as string;
      });

    // ── Delete ────────────────────────────────────────────────────────────────
    builder
      .addCase(deleteUser.pending, (state, action) => {
        state.isDeleting = action.meta.arg;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.isDeleting = null;
        state.items = state.items.filter((u) => u.id !== action.payload);
        if (state.pagination) state.pagination.totalCount = Math.max(0, state.pagination.totalCount - 1);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.isDeleting = null;
        state.error = action.payload as string;
      });
  },
});

export const { setSearch, clearError } = userSlice.actions;
export default userSlice.reducer;
