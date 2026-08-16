import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { type ApiResponse } from '@/types/api';

/**
 * Gateway API Base URL pointing to Spring Cloud Gateway (port 8080).
 */
const BASE_URL: string = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080';

/**
 * Universal Axios client instance configured with credentials and strict error handling.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Attach dynamic headers and trace context
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers.set('X-Client-Timestamp', new Date().toISOString());
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Standardize response unpacking
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    if (error.response?.data?.message) {
      console.error(`[API Error ${error.response.status}]: ${error.response.data.message}`);
    } else {
      console.error(`[Network Error]: ${error.message}`);
    }
    return Promise.reject(error);
  }
);
