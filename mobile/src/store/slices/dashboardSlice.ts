import { createSlice } from "@reduxjs/toolkit";
import type { DashboardState } from "../../types/dashboard.types";
import { fetchDashboardSummary } from "../actions/dashboardActions";

const initialState: DashboardState = {
  summary: null,
  isLoading: false,
  isRefreshing: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setRefreshing: (state, action) => {
      state.isRefreshing = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardSummary.pending, (state) => {
        if (state.summary !== null) {
          state.isRefreshing = true;
        } else {
          state.isLoading = true;
        }
        state.error = null;
      })
      .addCase(fetchDashboardSummary.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.summary = action.payload;
      })
      .addCase(fetchDashboardSummary.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.error = action.payload as string;
      });
  },
});

export const { setRefreshing } = dashboardSlice.actions;
export default dashboardSlice.reducer;
