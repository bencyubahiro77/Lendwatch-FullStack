import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../config/axios";
import { API_ENDPOINTS } from "../../config/api";
import type { UsersResponse, AppUser } from "../../types/user.types";

interface FetchUsersParams {
  page?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const fetchUsers = createAsyncThunk(
  "users/fetch",
  async (params: FetchUsersParams = {}, { rejectWithValue }) => {
    try {
      const { page = 1, search = "", sortBy = "created_at", sortOrder = "desc" } = params;
      const res = await axiosInstance.get<UsersResponse>(API_ENDPOINTS.GET_USERS, {
        params: { page, limit: 15, sortBy, sortOrder, search: search || undefined },
      });
      return { data: res.data, isFirstPage: page === 1 };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to load users.");
    }
  }
);

export const createUser = createAsyncThunk(
  "users/create",
  async (
    payload: { email: string; full_name: string; phone_number: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await axiosInstance.post<{ message: string; user: AppUser }>(
        API_ENDPOINTS.CREATE_USER,
        payload
      );
      return res.data.user;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to create user.");
    }
  }
);

export const updateUser = createAsyncThunk(
  "users/update",
  async (
    payload: { id: number; full_name?: string; phone_number?: string; password?: string },
    { rejectWithValue }
  ) => {
    try {
      const { id, ...data } = payload;
      await axiosInstance.put(API_ENDPOINTS.UPDATE_USER(id), data);
      return payload; // return locally for optimistic state update
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to update user.");
    }
  }
);

export const deleteUser = createAsyncThunk(
  "users/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(API_ENDPOINTS.DELETE_USER(id));
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || "Failed to delete user.");
    }
  }
);
