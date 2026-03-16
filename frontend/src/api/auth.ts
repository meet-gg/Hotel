import { apiClient } from './client';
import type { ApiResponse, User } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
  role?: 'customer' | 'owner';
  phone?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  login: (data: LoginPayload) => apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data),
  signup: (data: SignupPayload) => apiClient.post<ApiResponse<User>>('/auth/signup', data),
};
