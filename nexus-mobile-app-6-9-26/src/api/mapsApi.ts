import { apiClient } from './apiClient';

export const mapsApi = {
  /**
   * Get smart technician recommendation based on OpenStreetMap drive times
   */
  async getSmartSuggestion(jobAddress: string, staffList: { id: number | string; name: string; homeAddress?: string }[]): Promise<any> {
    try {
      const res = await apiClient.post('/maps/smart-suggestion', {
        jobAddress,
        staffList,
      });
      return res.data?.data || null;
    } catch {
      return null;
    }
  },
};
