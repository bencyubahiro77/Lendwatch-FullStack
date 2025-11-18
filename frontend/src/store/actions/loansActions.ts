import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/config/axios';
import { API_ENDPOINTS } from '@/config/api';
import type { Loan, PaginationParams } from '@/types';
import { dashboardSummary } from '@/store/actions/dashboardAction';

// Fetch loans
export const fetchLoans = createAsyncThunk(
  'loans/fetchLoans',
  async (params: PaginationParams = {}, { rejectWithValue }) => {
    try {
      const { skip = 0, limit = 100 } = params;
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.GET_LOANS}?skip=${skip}&limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch loans');
    }
  }
);

// Create loan
export const createLoan = createAsyncThunk(
  'loans/createLoan',
  async (loanData: Partial<Loan>, { rejectWithValue, dispatch }) => {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.CREATE_LOAN, loanData);
      dispatch(dashboardSummary());
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create loan');
    }
  }
);

// Update loan
export const updateLoan = createAsyncThunk(
  'loans/updateLoan',
  async ({ id, loanData }: { id: string; loanData: Partial<Loan> }, { rejectWithValue, dispatch }) => {
    try {
      const response = await axiosInstance.patch(API_ENDPOINTS.UPDATE_LOAN(id), loanData);
      dispatch(dashboardSummary());
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update loan');
    }
  }
);

// Delete loan
export const deleteLoan = createAsyncThunk(
  'loans/deleteLoan',
  async (id: string, { rejectWithValue, dispatch }) => {
    try {
      await axiosInstance.delete(API_ENDPOINTS.DELETE_LOAN(id));
      dispatch(dashboardSummary());
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete loan');
    }
  }
);
