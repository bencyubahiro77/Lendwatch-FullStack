import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../config/axios";
import { API_ENDPOINTS } from "../../config/api";
import type { DashboardSummary } from "../../types/dashboard.types";

export const fetchDashboardSummary = createAsyncThunk(
  "dashboard/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get<DashboardSummary>(
        API_ENDPOINTS.DASHBOARD_SUMMARY
      );
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to load dashboard."
      );
    }
  }
);
