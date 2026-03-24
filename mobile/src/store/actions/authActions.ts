import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance, { saveToken, clearToken, loadToken } from "../../config/axios";
import { API_ENDPOINTS } from "../../config/api";
import type { OTPRequest, LoginRequest, AuthResponse } from "../../types/auth.types";
import type { User } from "../../types/user.types";

// ── Step 1: Send email + password → triggers OTP email ──────────────────────
export const requestLoginOTP = createAsyncThunk(
  "auth/requestLoginOTP",
  async (credentials: OTPRequest, { rejectWithValue }) => {
    try {
      await axiosInstance.post(API_ENDPOINTS.REQUEST_LOGIN_OTP, credentials);
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to send OTP. Check your credentials."
      );
    }
  }
);

// ── Step 2: Send email + OTP → get token + fetch user ───────────────────────
export const loginWithOTP = createAsyncThunk(
  "auth/loginWithOTP",
  async (credentials: LoginRequest, { dispatch, rejectWithValue }) => {
    try {
      const res = await axiosInstance.post<AuthResponse>(API_ENDPOINTS.LOGIN, credentials);
      const { access_token } = res.data;

      await saveToken(access_token);

      const userAction = await dispatch(fetchCurrentUser());
      if (fetchCurrentUser.rejected.match(userAction)) {
        throw new Error(userAction.payload as string);
      }

      return { access_token, user: userAction.payload as User };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.detail || error.message || "Login failed."
      );
    }
  }
);

// ── Fetch logged-in user profile ─────────────────────────────────────────────
export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get<User>(API_ENDPOINTS.GET_CURRENT_USER);
      return res.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.detail || "Failed to load user."
      );
    }
  }
);

// ── Check stored token on app startup ────────────────────────────────────────
export const checkAuth = createAsyncThunk(
  "auth/checkAuth",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const token = await loadToken();
      if (!token) return rejectWithValue("No token");

      const userAction = await dispatch(fetchCurrentUser());
      if (fetchCurrentUser.rejected.match(userAction)) {
        await clearToken();
        return rejectWithValue("Token invalid");
      }

      return { access_token: token, user: userAction.payload as User };
    } catch {
      return rejectWithValue("Auth check failed");
    }
  }
);

// ── Logout ────────────────────────────────────────────────────────────────────
export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await axiosInstance.post(API_ENDPOINTS.LOGOUT);
    } catch {
      // ignore server errors on logout
    } finally {
      await clearToken();
    }
  }
);
