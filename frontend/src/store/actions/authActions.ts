import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/config/axios';
import { API_ENDPOINTS } from '@/config/api';
import type { LoginRequest, RegisterRequest, User } from '@/types';
import { isTokenExpired } from '@/utils/jwtDecoder';

// Request OTP for login
export const requestLoginOTP = createAsyncThunk(
  'auth/requestLoginOTP',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.REQUEST_LOGIN_OTP, credentials);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to request OTP');
    }
  }
);

// Fetch Current User
export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.GET_CURRENT_USER);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to fetch user');
    }
  }
);

// Login with OTP
export const login = createAsyncThunk(
  'auth/login',
  async (credentials: LoginRequest, { dispatch, rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.LOGIN, credentials);
      const { access_token } = response.data;

      // Store only token in localStorage
      localStorage.setItem('access_token', access_token);

      // Fetch user details immediately
      const userAction = await dispatch(fetchCurrentUser());

      if (fetchCurrentUser.rejected.match(userAction)) {
        throw new Error(userAction.payload as string);
      }

      const user = userAction.payload as User;

      return { access_token, user };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || error.message || 'Login failed');
    }
  }
);

// Register
export const register = createAsyncThunk(
  'auth/register',
  async (userData: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.REGISTER, userData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Registration failed');
    }
  }
);

// Check authentication status
export const checkAuth = createAsyncThunk(
  'auth/checkAuth',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const token = localStorage.getItem('access_token');

      if (!token) {
        return rejectWithValue('Not authenticated');
      }

      // Check if token is expired
      if (isTokenExpired(token)) {
        localStorage.removeItem('access_token');
        return rejectWithValue('Token expired');
      }

      // Token is valid, fetch user info
      const userAction = await dispatch(fetchCurrentUser());

      if (fetchCurrentUser.rejected.match(userAction)) {
        // If fetch fails (e.g. 401), clear token
        localStorage.removeItem('access_token');
        return rejectWithValue('Session expired or invalid');
      }

      const user = userAction.payload as User;
      return { user, access_token: token };

    } catch (error) {
      localStorage.removeItem('access_token');
      return rejectWithValue('Not authenticated');
    }
  }
);

// Logout
export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      // Clear localStorage
      localStorage.removeItem('access_token');
      return null;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);
