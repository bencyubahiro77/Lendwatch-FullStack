import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../config/axios";
import { API_ENDPOINTS } from "../../config/api";
import type { LoansResponse, Loan, LoanStatus } from "../../types/loan.types";

interface FetchLoansParams {
  page?: number;
  search?: string;
  filterStatus?: LoanStatus | "all";
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const fetchLoans = createAsyncThunk(
  "loans/fetch",
  async (params: FetchLoansParams = {}, { rejectWithValue }) => {
    try {
      const { page = 1, search = "", filterStatus = "all", sortBy = "created_at", sortOrder = "desc" } = params;
      const res = await axiosInstance.get<LoansResponse>(API_ENDPOINTS.GET_LOANS, {
        params: {
          page,
          limit: 15,
          sortBy,
          sortOrder,
          search: search || undefined,
          filterStatus: filterStatus && filterStatus !== "all" ? filterStatus : undefined,
        },
      });
      return { data: res.data, isFirstPage: page === 1 };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to load loans.");
    }
  }
);

export const createLoan = createAsyncThunk(
  "loans/create",
  async (
    payload: { borrower_id: number; amount: number; interest_rate?: number; due_date: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await axiosInstance.post<Loan>(API_ENDPOINTS.CREATE_LOAN, payload);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to create loan.");
    }
  }
);

export const updateLoan = createAsyncThunk(
  "loans/update",
  async (
    payload: { id: number; amount?: number; interest_rate?: number; due_date?: string; status?: LoanStatus },
    { rejectWithValue }
  ) => {
    try {
      const { id, ...data } = payload;
      const res = await axiosInstance.patch<Loan>(API_ENDPOINTS.UPDATE_LOAN(id), data);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to update loan.");
    }
  }
);

export const deleteLoan = createAsyncThunk(
  "loans/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(API_ENDPOINTS.DELETE_LOAN(id));
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to delete loan.");
    }
  }
);
