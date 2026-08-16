export type UserRole = 'USER' | 'CREATOR' | 'ADMIN' | 'MASTER_ADMIN';

export type UserStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED' | 'DEACTIVATED';

export interface ChannelSummary {
  id: string;
  userId: string;
  handle: string;
  name: string;
  avatarUrl?: string;
  subscriberCount: number;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  channel?: ChannelSummary;
  createdAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  handle: string;
}

export interface UpdateProfileRequest {
  name?: string;
  avatarUrl?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface AuthResponsePayload {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresInMs: number;
  user: User;
}
