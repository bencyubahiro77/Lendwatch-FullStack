import { createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '@/config/axios';
import { API_ENDPOINTS } from '@/config/api';

export const dashboardSummary = createAsyncThunk(
    'dashboard/summary',
    async (period: string | undefined = undefined, { rejectWithValue }) => {
        try {
            const params = period ? `?period=${period}` : '';
            const response = await axiosInstance.get(`${API_ENDPOINTS.GET_DASHBOARD_SUMMARY}${params}`);
            return response.data;
        } catch {
            return rejectWithValue("Error getting summary");
        }
    }
)
