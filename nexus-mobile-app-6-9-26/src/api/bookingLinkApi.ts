import { apiClient } from './apiClient';
import { BookingLinkItem } from '../types';

export const bookingLinkApi = {
  /**
   * Get all booking requests and secure links
   */
  async getBookingLinks(): Promise<BookingLinkItem[]> {
    const res = await apiClient.get<BookingLinkItem[]>('/booking-links');
    return Array.isArray(res.data) ? res.data : [];
  },

  /**
   * Generate a new self-booking request link for a tenant
   */
  async generateBookingLink(payload: {
    tenantId: number;
    description: string;
    durationHours?: number;
    assignmentPreference?: number | string;
    earliestDate?: string;
    internalNotes?: string;
    linkExpiryDays?: number;
  }): Promise<{ secureToken: string; bookingUrl: string }> {
    const res = await apiClient.post<any>('/booking-links', payload);
    const data = res.data?.data || res.data;
    const appUrl = process.env.EXPO_PUBLIC_APP_URL || 'https://nexus-fms.netlify.app';
    return {
      secureToken: data.secureToken,
      bookingUrl: `${appUrl}/booking/${data.secureToken}`,
    };
  },
  /**
   * Update a booking link by ID
   */
  async updateBookingLink(id: number, payload: {
    description?: string;
    durationHours?: number;
    assignmentPreference?: number | string;
    earliestDate?: string;
    internalNotes?: string;
    linkExpiryDays?: number;
    priority?: string;
  }): Promise<void> {
    await apiClient.put(`/booking-links/${id}`, payload);
  },
  /**
   * Delete a booking link by ID
   */
  async deleteBookingLink(id: number): Promise<void> {
    await apiClient.delete(`/booking-links/${id}`);
  },
};
