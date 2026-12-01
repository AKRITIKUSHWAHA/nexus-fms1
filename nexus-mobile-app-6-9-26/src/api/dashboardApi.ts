import { apiClient } from './apiClient';
import { DashboardStats, ApiResponse } from '../types';

export const dashboardApi = {
  /**
   * Get aggregated operational stats for Admin Dashboard
   */
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await apiClient.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    return res.data.data;
  },
};
