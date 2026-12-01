import { apiClient } from './apiClient';
import {
  Job,
  StaffProfile,
  JobCompletionEvidenceResponse,
  CompleteJobPayload,
  CancelJobPayload,
  TechInventoryPickerItem,
  ApiResponse,
} from '../types';

export const staffApi = {
  /**
   * Get all work orders assigned to the logged in technician
   */
  async getMyJobs(): Promise<Job[]> {
    const res = await apiClient.get<ApiResponse<Job[]> | Job[]>('/staff/my-jobs');
    if (Array.isArray(res.data)) return res.data;
    return (res.data as ApiResponse<Job[]>).data || [];
  },

  /**
   * Get details of a single assigned work order
   */
  async getMyJobById(jobId: number): Promise<Job> {
    const res = await apiClient.get<ApiResponse<Job> | Job>(`/staff/my-jobs/${jobId}`);
    return (res.data as any).data || res.data;
  },

  /**
   * Atomic Job Completion: submits report summary, materials JSON, and proof photo uploads
   */
  async completeJobAtomic(jobId: number, payload: CompleteJobPayload): Promise<void> {
    const formData = new FormData();
    formData.append('completion_report', payload.completion_report.trim());
    formData.append('materials', JSON.stringify(payload.materials || []));

    // Append After Photos (Mandatory)
    if (payload.afterPhotos && payload.afterPhotos.length > 0) {
      payload.afterPhotos.forEach((photo, idx) => {
        formData.append('afterPhotos', {
          uri: photo.uri,
          name: photo.name || `after_${idx}_${Date.now()}.jpg`,
          type: photo.type || 'image/jpeg',
        } as any);
      });
    }

    // Append Before Photos (Optional)
    if (payload.beforePhotos && payload.beforePhotos.length > 0) {
      payload.beforePhotos.forEach((photo, idx) => {
        formData.append('beforePhotos', {
          uri: photo.uri,
          name: photo.name || `before_${idx}_${Date.now()}.jpg`,
          type: photo.type || 'image/jpeg',
        } as any);
      });
    }

    // Append Receipts (Optional)
    if (payload.receipts && payload.receipts.length > 0) {
      payload.receipts.forEach((photo, idx) => {
        formData.append('receipts', {
          uri: photo.uri,
          name: photo.name || `receipt_${idx}_${Date.now()}.jpg`,
          type: photo.type || 'image/jpeg',
        } as any);
      });
    }

    await apiClient.post(`/jobs/${jobId}/complete`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Edit completion evidence for an already-completed job
   */
  async updateCompletedJobEvidence(
    jobId: number,
    payload: {
      completion_report?: string;
      materials?: any[];
      afterPhotos?: { uri: string; name: string; type: string }[];
      beforePhotos?: { uri: string; name: string; type: string }[];
      receipts?: { uri: string; name: string; type: string }[];
    }
  ): Promise<void> {
    const formData = new FormData();
    if (payload.completion_report) {
      formData.append('completion_report', payload.completion_report.trim());
    }
    if (payload.materials) {
      formData.append('materials', JSON.stringify(payload.materials));
    }

    if (payload.afterPhotos) {
      payload.afterPhotos.forEach((photo, idx) => {
        formData.append('afterPhotos', {
          uri: photo.uri,
          name: photo.name || `after_${idx}.jpg`,
          type: photo.type || 'image/jpeg',
        } as any);
      });
    }

    if (payload.beforePhotos) {
      payload.beforePhotos.forEach((photo, idx) => {
        formData.append('beforePhotos', {
          uri: photo.uri,
          name: photo.name || `before_${idx}.jpg`,
          type: photo.type || 'image/jpeg',
        } as any);
      });
    }

    if (payload.receipts) {
      payload.receipts.forEach((photo, idx) => {
        formData.append('receipts', {
          uri: photo.uri,
          name: photo.name || `receipt_${idx}.jpg`,
          type: photo.type || 'image/jpeg',
        } as any);
      });
    }

    await apiClient.put(`/staff/jobs/${jobId}/completion-evidence`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Get completion evidence (report, photos, materials)
   */
  async getCompletionEvidence(jobId: number): Promise<JobCompletionEvidenceResponse['data']> {
    const res = await apiClient.get<JobCompletionEvidenceResponse>(`/staff/jobs/${jobId}/completion-evidence`);
    return res.data.data;
  },

  /**
   * Delete a single completion proof photo
   */
  async deleteCompletionMedia(mediaId: number): Promise<void> {
    await apiClient.delete(`/staff/media/${mediaId}`);
  },

  /**
   * Get lightweight inventory items list for technician materials picker
   */
  async getStaffInventoryItems(): Promise<TechInventoryPickerItem[]> {
    const res = await apiClient.get<ApiResponse<TechInventoryPickerItem[]>>('/staff/inventory');
    return res.data.data || [];
  },

  /**
   * Cancel or reschedule an assigned job
   */
  async cancelJob(jobId: number, payload: CancelJobPayload): Promise<void> {
    const formData = new FormData();
    formData.append('cancellationType', payload.cancellationType);
    if (payload.reason) formData.append('reason', payload.reason.trim());
    if (payload.notes) formData.append('notes', payload.notes.trim());

    if (payload.proof) {
      formData.append('proof', {
        uri: payload.proof.uri,
        name: payload.proof.name || 'cancellation_proof.jpg',
        type: payload.proof.type || 'image/jpeg',
      } as any);
    }

    await apiClient.post(`/jobs/${jobId}/cancel`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Staff directory list (Admin & Office team)
   */
  async getStaff(): Promise<StaffProfile[]> {
    const res = await apiClient.get<ApiResponse<StaffProfile[]> | StaffProfile[]>('/staff');
    if (Array.isArray(res.data)) return res.data;
    return (res.data as ApiResponse<StaffProfile[]>).data || [];
  },

  /**
   * Get single staff profile
   */
  async getStaffById(id: number | string): Promise<StaffProfile> {
    const res = await apiClient.get<ApiResponse<StaffProfile>>(`/staff/${id}`);
    return (res.data as any).data || res.data;
  },

  /**
   * Update staff profile (own or admin)
   */
  async updateStaff(id: number | string, data: FormData | Partial<StaffProfile> | Record<string, any>): Promise<void> {
    const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined;
    await apiClient.put(`/staff/${id}`, data, { headers });
  },

  /**
   * Create a new staff member/technician (Office Admin only)
   */
  async createStaff(formData: FormData): Promise<void> {
    await apiClient.post('/staff', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  /**
   * Delete staff member (Office Admin only)
   */
  async deleteStaff(id: number | string): Promise<void> {
    await apiClient.delete(`/staff/${id}`);
  },

  /**
   * Register or update mobile push notification token
   */
  async savePushToken(pushToken: string): Promise<void> {
    await apiClient.put('/staff/push-token', { pushToken });
  },
};

