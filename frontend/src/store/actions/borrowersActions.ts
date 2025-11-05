import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/config/axios';
import { API_ENDPOINTS } from '@/config/api';
import type { Borrower, PaginationParams } from '@/types';

// Fetch borrowers
export const fetchBorrowers = createAsyncThunk(
  'borrowers/fetchBorrowers',
  async (params: PaginationParams = {}, { rejectWithValue }) => {
    try {
      const { skip = 0, limit = 100 } = params;
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.GET_BORROWERS}?skip=${skip}&limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch borrowers');
    }
  }
);

// Create borrower
export const createBorrower = createAsyncThunk(
  'borrowers/createBorrower',
  async (borrowerData: Partial<Borrower>, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.CREATE_BORROWER, borrowerData);
      return response.data.borrower;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create borrower');
    }
  }
);

// Update borrower
export const updateBorrower = createAsyncThunk(
  'borrowers/updateBorrower',
  async ({ id, borrowerData }: { id: string; borrowerData: Partial<Borrower> }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(API_ENDPOINTS.UPDATE_BORROWER(id), borrowerData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update borrower');
    }
  }
);

// Delete borrower
export const deleteBorrower = createAsyncThunk(
  'borrowers/deleteBorrower',
  async (id: string, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(API_ENDPOINTS.DELETE_BORROWER(id));
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete borrower');
    }
  }
);
