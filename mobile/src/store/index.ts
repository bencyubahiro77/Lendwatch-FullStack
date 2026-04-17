import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import dashboardReducer from "./slices/dashboardSlice";
import borrowerReducer from "./slices/borrowerSlice";
import userReducer from "./slices/userSlice";
import loanReducer from "./slices/loanSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    borrowers: borrowerReducer,
    users: userReducer,
    loans: loanReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
