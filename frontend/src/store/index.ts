import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import borrowersReducer from './slices/borrowersSlice';
import loansReducer from './slices/loansSlice';
import usersReducer from './slices/usersSlice';
import dashboardReducer from './slices/dashboardSlice';
import chatReducer from './slices/chatSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    borrowers: borrowersReducer,
    loans: loansReducer,
    users: usersReducer,
    dashboard: dashboardReducer,
    chat: chatReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
