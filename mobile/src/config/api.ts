export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export const API_ENDPOINTS = {
  REQUEST_LOGIN_OTP:  "/auth/req-login-otp",
  LOGIN:              "/auth/login",
  LOGOUT:             "/auth/logout",
  GET_CURRENT_USER:   "/auth/me",
  DASHBOARD_SUMMARY:  "/dashboard/summary",
};
