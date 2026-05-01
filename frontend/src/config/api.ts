export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REQUEST_LOGIN_OTP: '/auth/req-login-otp',
  GET_CURRENT_USER: '/auth/me',
  REQUEST_RESET_OTP: '/auth/req-pass-reset-otp',
  VERIFY_RESET_OTP: '/auth/verify-reset-otp',
  RESET_PASSWORD: '/auth/reset-password',
  
  // Users
  REGISTER: '/user/register',
  GET_USERS: '/user/get-users',
  GET_USER: (id: string) => `/user/get-user/${id}`,
  UPDATE_USER: (id: string) => `/user/update-user/${id}`,
  DELETE_USER: (id: string) => `/user/delete-user/${id}`,
  
  // Borrowers
  CREATE_BORROWER: '/borrower/create-borrower',
  GET_BORROWERS: '/borrower/get-borrowers',
  UPDATE_BORROWER: (id: string) => `/borrower/update-borrower/${id}`,
  DELETE_BORROWER: (id: string) => `/borrower/delete-borrower/${id}`,
  
  // Loans
  CREATE_LOAN: '/loan/create-loan',
  GET_LOANS: '/loan/get-my-loans',
  GET_BORROWER_LOANS: (id: string) => `/loan/borrower/${id}/loans`,
  UPDATE_LOAN: (id: string) => `/loan/update-loan/${id}`,
  DELETE_LOAN: (id: string) => `/loan/delete-loan/${id}`,

  // Dashboard
  GET_DASHBOARD_SUMMARY: '/dashboard/summary',

  // Ai
  CHAT: '/ai/chat',
  
  // System
  HEALTH: '/health',
};
