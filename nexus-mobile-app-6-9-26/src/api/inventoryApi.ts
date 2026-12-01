import { apiClient } from './apiClient';
import { InventoryItem, RestockPayload, ApiResponse } from '../types';

export const inventoryApi = {
  /**
   * Get all inventory items (Office Admin only)
   */
  async getInventory(filters: { status?: string; lowStock?: boolean } = {}): Promise<InventoryItem[]> {
    const query = new URLSearchParams();
    if (filters.status) query.append('status', filters.status);
    if (filters.lowStock) query.append('lowStock', 'true');

    const qs = query.toString();
    const endpoint = `/inventory${qs ? `?${qs}` : ''}`;
    const res = await apiClient.get<ApiResponse<InventoryItem[]> | { data: InventoryItem[] }>(endpoint);
    return res.data.data || [];
  },

  /**
   * Get single inventory item by ID
   */
  async getInventoryItem(id: number): Promise<InventoryItem> {
    const res = await apiClient.get<ApiResponse<InventoryItem>>(`/inventory/${id}`);
    return res.data.data;
  },

  /**
   * Create new inventory item
   */
  async createInventoryItem(data: Partial<InventoryItem>): Promise<void> {
    await apiClient.post('/inventory', data);
  },

  /**
   * Update existing inventory item
   */
  async updateInventoryItem(id: number, data: Partial<InventoryItem>): Promise<void> {
    await apiClient.put(`/inventory/${id}`, data);
  },

  /**
   * Deactivate inventory item
   */
  async deleteInventoryItem(id: number): Promise<void> {
    await apiClient.delete(`/inventory/${id}`);
  },

  /**
   * Restock item quantity with notes
   */
  async restockItem(id: number, payload: RestockPayload): Promise<void> {
    await apiClient.post(`/inventory/${id}/restock`, payload);
  },
};
