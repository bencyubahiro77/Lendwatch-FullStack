import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../config/axios";
import { API_ENDPOINTS } from "../../config/api";
import type { BorrowersResponse, Borrower } from "../../types/borrower.types";

interface FetchParams {
  page?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const fetchBorrowers = createAsyncThunk(
  "borrowers/fetch",
  async (params: FetchParams = {}, { rejectWithValue }) => {
    try {
      const { page = 1, search = "", sortBy = "created_at", sortOrder = "desc" } = params;
      const res = await axiosInstance.get<BorrowersResponse>(API_ENDPOINTS.GET_BORROWERS, {
        params: { page, limit: 15, sortBy, sortOrder, search: search || undefined },
      });
      return { data: res.data, isFirstPage: page === 1 };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to load borrowers.");
    }
  }
);

export const createBorrower = createAsyncThunk(
  "borrowers/create",
  async (payload: { name: string; phone: string }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post<{ borrower: Borrower }>(
        API_ENDPOINTS.CREATE_BORROWER,
        payload
      );
      return res.data.borrower;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to create borrower.");
    }
  }
);

export const updateBorrower = createAsyncThunk(
  "borrowers/update",
  async (payload: { id: number; name?: string; phone?: string }, { rejectWithValue }) => {
    try {
      const { id, ...data } = payload;
      const res = await axiosInstance.patch<Borrower>(API_ENDPOINTS.UPDATE_BORROWER(id), data);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to update borrower.");
    }
  }
);

export const deleteBorrower = createAsyncThunk(
  "borrowers/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(API_ENDPOINTS.DELETE_BORROWER(id));
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to delete borrower.");
    }
  }
);
