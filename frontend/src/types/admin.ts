import { type User, type UserRole, type UserStatus } from './auth';

export interface AdminUserListItem extends User {
  videoCount?: number;
}

export interface UpdateUserRoleRequest {
  role: UserRole;
}

export interface UpdateUserStatusRequest {
  status: UserStatus;
}
