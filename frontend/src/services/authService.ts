import { apiClient } from './apiClient';
import { type ApiResponse } from '@/types/api';
import {
  type User,
  type LoginRequest,
  type RegisterRequest,
  type UpdateProfileRequest,
  type ChangePasswordRequest,
  type AuthResponsePayload,
} from '@/types/auth';

/**
 * Authentication service handling credentials, cookie session lifecycle, and profile management.
 */
export const authService = {
  /**
   * Authenticates user credentials via POST /api/v1/auth/login.
   * Stores JWT accessToken & refreshToken in localStorage and returns authenticated user.
   */
  async login(credentials: LoginRequest): Promise<User> {
    const response = await apiClient.post<ApiResponse<AuthResponsePayload>>(
      '/api/v1/auth/login',
      credentials
    );
    const { accessToken, refreshToken, user } = response.data.data;
    if (accessToken) {
      localStorage.setItem('aurora_access_token', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('aurora_refresh_token', refreshToken);
    }
    return user;
  },

  /**
   * Registers a new user and creator channel via POST /api/v1/auth/register.
   * Stores JWT accessToken & refreshToken in localStorage and returns registered user.
   */
  async register(data: RegisterRequest): Promise<User> {
    const response = await apiClient.post<ApiResponse<AuthResponsePayload>>(
      '/api/v1/auth/register',
      data
    );
    const { accessToken, refreshToken, user } = response.data.data;
    if (accessToken) {
      localStorage.setItem('aurora_access_token', accessToken);
    }
    if (refreshToken) {
      localStorage.setItem('aurora_refresh_token', refreshToken);
    }
    return user;
  },

  /**
   * Logs out user session, revokes refresh tokens via POST /api/v1/auth/logout,
   * and clears local token storage.
   */
  async logout(): Promise<void> {
    try {
      await apiClient.post<ApiResponse<void>>('/api/v1/auth/logout');
    } catch (err) {
      console.warn('Logout API call failed, proceeding to clear local session:', err);
    } finally {
      localStorage.removeItem('aurora_access_token');
      localStorage.removeItem('aurora_refresh_token');
    }
  },

  /**
   * Retrieves active session user profile via GET /api/v1/auth/me.
   */
  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>('/api/v1/auth/me');
    return response.data.data;
  },

  /**
   * Updates user name and avatar via PUT /api/v1/users/profile.
   */
  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const response = await apiClient.put<ApiResponse<User>>('/api/v1/users/profile', data);
    return response.data.data;
  },

  /**
   * Updates user password via PUT /api/v1/users/password.
   */
  async changePassword(data: ChangePasswordRequest): Promise<void> {
    await apiClient.put<ApiResponse<void>>('/api/v1/users/password', data);
  },
};
