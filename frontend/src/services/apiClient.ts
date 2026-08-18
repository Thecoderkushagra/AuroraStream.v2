import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { type ApiResponse } from '@/types/api';
import { toastError } from '@/utils/toast';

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

// Request Interceptor: Attach dynamic headers, trace context, and Authorization Bearer token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    config.headers.set('X-Client-Timestamp', new Date().toISOString());
    const token = localStorage.getItem('aurora_access_token');
    if (token && !config.headers.has('Authorization')) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

let lastNetworkErrorTime = 0;
const DEBOUNCE_INTERVAL_MS = 5000;

// Response Interceptor: Standardize response unpacking and handle unauthorized session expiry
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    const status = error.response?.status;
    const now = Date.now();

    if (status === 401) {
      // Clear expired local token on 401 response
      localStorage.removeItem('aurora_access_token');
      localStorage.removeItem('aurora_refresh_token');
    } else if (!error.response && now - lastNetworkErrorTime > DEBOUNCE_INTERVAL_MS) {
      lastNetworkErrorTime = now;
      toastError('Network error. Unable to reach AuroraStream servers.');
    }

    if (error.response?.data?.message) {
      console.error(`[API Error ${error.response.status}]: ${error.response.data.message}`);
    } else {
      console.error(`[Network Error]: ${error.message}`);
    }
    return Promise.reject(error);
  }
);
