import { apiClient } from './apiClient';
import { CalendarResponse, DispatchJobPayload } from '../types';

export const calendarApi = {
  /**
   * Get calendar schedule & technician dispatches
   */
  async getCalendar(params: { start?: string; end?: string; staffId?: string } = {}): Promise<CalendarResponse> {
    const query = new URLSearchParams();
    if (params.start) query.append('start', params.start);
    if (params.end) query.append('end', params.end);
    if (params.staffId) query.append('staffId', params.staffId);

    const qs = query.toString();
    const endpoint = `/calendar${qs ? `?${qs}` : ''}`;
    const res = await apiClient.get<CalendarResponse>(endpoint);
    return res.data;
  },

  /**
   * Dispatch work order to a technician slot (Office Admin / Office Team only)
   */
  async dispatchJob(payload: DispatchJobPayload): Promise<void> {
    await apiClient.post('/calendar/dispatch', payload);
  },
};
