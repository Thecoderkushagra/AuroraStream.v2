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
   * Gateway & backend set secure HttpOnly cookies for session management.
   */
  async login(credentials: LoginRequest): Promise<User> {
    const response = await apiClient.post<ApiResponse<AuthResponsePayload>>(
      '/api/v1/auth/login',
      credentials
    );
    return response.data.data.user;
  },

  /**
   * Registers a new user and creator channel via POST /api/v1/auth/register.
   */
  async register(data: RegisterRequest): Promise<User> {
    const response = await apiClient.post<ApiResponse<AuthResponsePayload>>(
      '/api/v1/auth/register',
      data
    );
    return response.data.data.user;
  },

  /**
   * Logs out user session and revokes refresh tokens via POST /api/v1/auth/logout.
   */
  async logout(): Promise<void> {
    await apiClient.post<ApiResponse<void>>('/api/v1/auth/logout');
  },

  /**
   * Retrieves active session user profile via GET /api/v1/auth/me (or /api/v1/users/me).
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
