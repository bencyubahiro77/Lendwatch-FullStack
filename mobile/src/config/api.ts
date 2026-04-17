export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export const API_ENDPOINTS = {
  REQUEST_LOGIN_OTP:  "/auth/req-login-otp",
  LOGIN:              "/auth/login",
  LOGOUT:             "/auth/logout",
  GET_CURRENT_USER:   "/auth/me",
  DASHBOARD_SUMMARY:  "/dashboard/summary",
  GET_BORROWERS:      "/borrower/get-borrowers",
  CREATE_BORROWER:    "/borrower/create-borrower",
  UPDATE_BORROWER:    (id: number) => `/borrower/update-borrower/${id}`,
  DELETE_BORROWER:    (id: number) => `/borrower/delete-borrower/${id}`,

  GET_USERS:          "/user/get-users",
  CREATE_USER:        "/user/register",
  UPDATE_USER:        (id: number) => `/user/update-user/${id}`,
  DELETE_USER:        (id: number) => `/user/delete-user/${id}`,

  GET_LOANS:          "/loan/get-my-loans",
  CREATE_LOAN:        "/loan/create-loan",
  UPDATE_LOAN:        (id: number) => `/loan/update-loan/${id}`,
  DELETE_LOAN:        (id: number) => `/loan/delete-loan/${id}`,
};
