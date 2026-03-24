import { createSlice } from "@reduxjs/toolkit";
import type { AuthState } from "../../types/auth.types";
import {
  requestLoginOTP,
  loginWithOTP,
  fetchCurrentUser,
  checkAuth,
  logout,
} from "../actions/authActions";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  otpLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // ── Request OTP ──────────────────────────────────────────────────────────
    builder
      .addCase(requestLoginOTP.pending, (state) => {
        state.otpLoading = true;
        state.error = null;
      })
      .addCase(requestLoginOTP.fulfilled, (state) => {
        state.otpLoading = false;
      })
      .addCase(requestLoginOTP.rejected, (state, action) => {
        state.otpLoading = false;
        state.error = action.payload as string;
      });

    // ── Login with OTP ────────────────────────────────────────────────────────
    builder
      .addCase(loginWithOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginWithOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
      })
      .addCase(loginWithOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // ── Fetch current user ────────────────────────────────────────────────────
    builder
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
      });

    // ── Check auth on startup ─────────────────────────────────────────────────
    builder
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
        state.user = null;
      });

    // ── Logout ────────────────────────────────────────────────────────────────
    builder.addCase(logout.fulfilled, (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
