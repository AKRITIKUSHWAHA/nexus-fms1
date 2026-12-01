import { apiClient } from './apiClient';

export interface SystemSettings {
  companyName?: string;
  tagline?: string;
  supportPhone?: string;
  supportEmail?: string;
  businessHoursStart?: string;
  businessHoursEnd?: string;
  defaultDuration?: string;
  autoExpiryDays?: string;
  smsEnabled?: boolean;
  emailEnabled?: boolean;
  autoAssignStaff?: boolean;
  requirePhotoUpload?: boolean;
  reminderHoursBefore?: string;
}

export const settingsApi = {
  async getSettings(): Promise<SystemSettings> {
    try {
      const res = await apiClient.get<any>('/settings');
      return res.data?.data || res.data;
    } catch {
      return {
        companyName: 'Nexus FMS Ltd.',
        tagline: 'Facility Management System • nexusfms.com',
        supportPhone: '0121 769 1767',
        supportEmail: 'info@nexusfms.com',
        businessHoursStart: '08:00',
        businessHoursEnd: '18:00',
        defaultDuration: '1.5',
        autoExpiryDays: '7',
        smsEnabled: true,
        emailEnabled: true,
        autoAssignStaff: false,
        requirePhotoUpload: true,
        reminderHoursBefore: '24',
      };
    }
  },
};
