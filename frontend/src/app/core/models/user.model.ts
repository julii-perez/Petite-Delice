export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  fullName: string;
  email: string;
  username: string;
  role: UserRole;
  avatarUrl: string;
  bio?: string;
  createdAt: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  username: string;
  password: string;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}
