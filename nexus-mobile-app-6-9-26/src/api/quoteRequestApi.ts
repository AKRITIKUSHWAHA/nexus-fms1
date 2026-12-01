import { apiClient } from './apiClient';
import { QuoteRequestItem } from '../types';

export const quoteRequestApi = {
  /**
   * Get all quote photo requests and uploaded photos
   */
  async getQuoteRequests(): Promise<QuoteRequestItem[]> {
    const res = await apiClient.get<QuoteRequestItem[]>('/quote-requests');
    return Array.isArray(res.data) ? res.data : [];
  },

  /**
   * Generate a new photo request token link
   */
  async generateQuoteRequest(payload: {
    tenantId: number;
    description: string;
    photoInstructions?: string;
    maxPhotos?: number;
    linkExpiryDays?: number;
    internalNotes?: string;
  }): Promise<{ secureToken: string; uploadUrl: string }> {
    const res = await apiClient.post<any>('/quote-requests', payload);
    const data = res.data?.data || res.data;
    const appUrl = process.env.EXPO_PUBLIC_APP_URL || 'https://nexus-fms.netlify.app';
    return {
      secureToken: data.secureToken,
      uploadUrl: `${appUrl}/quote-upload/${data.secureToken}`,
    };
  },
};
