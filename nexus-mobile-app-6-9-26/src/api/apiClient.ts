import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { storage } from '../utils/storage';

const DEFAULT_API_BASE_URL = 'https://nexusfmsbackend-production.up.railway.app/api/v1';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  process.env.EXPO_PUBLIC_BASE_URL ||
  DEFAULT_API_BASE_URL
).trim();

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Accept': 'application/json',
  },
});

// Request Interceptor: Injects Bearer Token from SecureStore
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // Never send old or stale Authorization headers to login or public endpoints
    const isPublicOrAuth = config.url?.includes('/auth/login') || config.url?.includes('/public/');
    if (!isPublicOrAuth) {
      const token = await storage.getToken();
      if (token && token !== 'null' && token !== 'undefined' && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Normalizes errors, silently handles 401, without raising console.warn LogBox banners
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<any>) => {
    const isLoginEndpoint = error.config?.url?.includes('/auth/login');

    // If an authenticated endpoint returns 401, silently clear the invalid session
    if (error.response?.status === 401 && !isLoginEndpoint) {
      await storage.clearAll().catch(() => {});
    }

    const message =
      error.response?.data?.message ||
      (error.response?.status === 401 ? 'Invalid email or password.' : null) ||
      error.message ||
      'Network connection failed. Please check your internet connection.';

    return Promise.reject(new Error(message));
  }
);
