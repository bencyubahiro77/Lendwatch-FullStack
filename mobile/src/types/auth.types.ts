import type { User } from "./user.types";

export interface LoginRequest {
  email: string;
  otp: string;
}

export interface OTPRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  otpLoading: boolean;   // loading state specifically for OTP request step
  error: string | null;
}
