import { apiClient } from './apiClient';
import { Job, PipelineStage, ApiResponse } from '../types';

export const jobsApi = {
  /**
   * Get all work orders with optional section/search/staff filters
   */
  async getJobs(params: { section?: PipelineStage | string; search?: string; staffId?: string } = {}): Promise<Job[]> {
    const query = new URLSearchParams();
    if (params.section) query.append('section', params.section);
    if (params.search) query.append('search', params.search);
    if (params.staffId) query.append('staffId', params.staffId);

    const qs = query.toString();
    const endpoint = `/jobs${qs ? `?${qs}` : ''}`;
    const res = await apiClient.get<ApiResponse<Job[]> | Job[]>(endpoint);
    if (Array.isArray(res.data)) return res.data;
    return (res.data as ApiResponse<Job[]>).data || [];
  },

  /**
   * Get single work order by ID
   */
  async getJobById(id: number): Promise<Job> {
    const res = await apiClient.get<ApiResponse<Job> | Job>(`/jobs/${id}`);
    return (res.data as any).data || res.data;
  },

  /**
   * Move pipeline stage (Quotes -> Ready to Quote -> Jobs Waiting Booking -> Jobs -> Completed Jobs)
   */
  async moveJobStage(id: number, section: PipelineStage): Promise<void> {
    await apiClient.put(`/jobs/${id}/stage`, { section });
  },

  /**
   * Update job status, scheduled date/time slot, or assigned technician
   */
  async updateJobStatus(id: number, payload: Partial<Job> | Record<string, any>): Promise<void> {
    await apiClient.put(`/jobs/${id}/status`, payload);
  },

  /**
   * Delete work order (Office Admin only)
   */
  async deleteJob(id: number): Promise<void> {
    await apiClient.delete(`/jobs/${id}`);
  },

  /**
   * Create a new work order (Office Admin only)
   */
  async createJob(payload: Record<string, any>): Promise<Job> {
    const res = await apiClient.post<ApiResponse<Job> | { data: Job }>('/jobs', payload);
    return (res.data as any).data || res.data;
  },
};
