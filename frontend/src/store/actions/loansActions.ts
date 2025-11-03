import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/config/axios';
import { API_ENDPOINTS } from '@/config/api';
import type { Loan, PaginationParams } from '@/types';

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
  async (loanData: Partial<Loan>, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.CREATE_LOAN, loanData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create loan');
    }
  }
);
