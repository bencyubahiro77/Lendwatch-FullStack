import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/config/axios';
import { API_ENDPOINTS } from '@/config/api';
import type { User, PaginationParams } from '@/types';

// Fetch users (Admin only)
export const fetchUsers = createAsyncThunk(
  'users/fetchUsers',
  async (params: PaginationParams = {}, { rejectWithValue }) => {
    try {
      const { skip = 0, limit = 100 } = params;
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.GET_USERS}?skip=${skip}&limit=${limit}`
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch users');
    }
  }
);

// Delete user (Admin only)
export const deleteUser = createAsyncThunk(
  'users/deleteUser',
  async (id: string, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(API_ENDPOINTS.DELETE_USER(id));
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete user');
    }
  }
);

// Update user (Admin only)
export const updateUser = createAsyncThunk(
  'users/updateUser',
  async ({ id, userData }: { id: string; userData: Partial<User> }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(API_ENDPOINTS.UPDATE_USER(id), userData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update user');
    }
  }
);

export const updateUserProfile = createAsyncThunk(
    'user/updateProfile',
    async (
        { userId, data }: { userId: string; data: { full_name?: string; phone_number?: string } },
        { rejectWithValue }
    ) => {
        try {
            const response = await axiosInstance.put(API_ENDPOINTS.UPDATE_USER(userId), data);
            return response.data;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.detail || 'Failed to update profile');
        }
    }
);

