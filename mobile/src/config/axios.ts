import axios from "axios";
import { API_BASE_URL } from "./api";
import * as SecureStore from "expo-secure-store";

export const TOKEN_KEY = "access_token";

// In-memory token so synchronous axios interceptor can read it
let _token: string | null = null;

export function setMemoryToken(token: string | null) {
  _token = token;
}

export function getMemoryToken() {
  return _token;
}

// Persist token to SecureStore (async) + memory
export async function saveToken(token: string) {
  _token = token;
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// Clear token from SecureStore + memory
export async function clearToken() {
  _token = null;
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// Load token from SecureStore into memory (call on app start)
export async function loadToken(): Promise<string | null> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  _token = token;
  return token;
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token from memory on every request
axiosInstance.interceptors.request.use((config) => {
  if (_token) {
    config.headers.Authorization = `Bearer ${_token}`;
  }
  return config;
});

export default axiosInstance;
