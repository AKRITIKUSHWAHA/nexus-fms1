import { apiClient } from './apiClient';
import { Tenant, ApiResponse } from '../types';

export const tenantApi = {
  /**
   * Get residents/tenants list
   */
  async getTenants(search?: string): Promise<Tenant[]> {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<ApiResponse<Tenant[]> | { data: Tenant[] }>(`/tenants${query}`);
    return res.data.data || [];
  },

  /**
   * Get single resident
   */
  async getTenantById(id: number): Promise<Tenant> {
    const res = await apiClient.get<ApiResponse<Tenant>>(`/tenants/${id}`);
    return res.data.data;
  },

  /**
   * Create new resident (Office Admin)
   */
  async createTenant(data: FormData | Record<string, any>): Promise<void> {
    const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    await apiClient.post('/tenants', data, { headers });
  },

  /**
   * Update resident
   */
  async updateTenant(id: number, data: FormData | Partial<Tenant> | Record<string, any>): Promise<void> {
    const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    await apiClient.put(`/tenants/${id}`, data, { headers });
  },

  /**
   * Delete resident
   */
  async deleteTenant(id: number): Promise<void> {
    await apiClient.delete(`/tenants/${id}`);
  },
};
