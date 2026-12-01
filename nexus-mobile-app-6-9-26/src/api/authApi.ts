import { apiClient } from './apiClient';
import { LoginResponse, AuthMeResponse } from '../types';

export const authApi = {
  /**
   * Authenticate user with email and password
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    const res = await apiClient.post<LoginResponse>('/auth/login', {
      email: email.trim().toLowerCase(),
      password: password.trim(),
    });
    return res.data;
  },

  /**
   * Fetch current authenticated user profile
   */
  async getMe(): Promise<AuthMeResponse> {
    const res = await apiClient.get<AuthMeResponse>('/auth/me');
    return res.data;
  },
};
