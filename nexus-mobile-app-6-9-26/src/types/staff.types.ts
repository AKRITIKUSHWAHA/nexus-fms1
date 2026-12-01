export interface StaffProfile {
  id: string | number;
  profileId?: number;
  userId?: number;
  staffCode: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  color: string;
  avatarUrl?: string;
  workingDays: string[];
  workingHours: {
    start: string;
    end: string;
  };
  breakTime?: {
    start: string;
    end: string;
  };
  kpiScore?: number;
  jobsCompleted?: number;
  rating?: number;
  revisits?: number;
  revisitRate?: number;
  homeAddress?: string;
  homePostcode?: string;
  dutyStatus?: string;
}

export interface Tenant {
  id: number;
  full_name: string;
  phone: string;
  email?: string;
  address: string;
  notes?: string;
  avatar_url?: string;
  document_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  notification_type: string;
  title: string;
  message: string;
  related_entity_type?: string;
  related_entity_id?: number;
  action_url?: string;
  is_read: number | boolean;
  created_at: string;
  read_at?: string;
}

export interface BookingLinkItem {
  id: number;
  secureToken: string;
  assignmentPreference?: number | null;
  earliestDate?: string | null;
  internalNotes?: string | null;
  status: 'WAITING_FOR_BOOKING' | 'BOOKED' | 'EXPIRED' | 'CANCELLED';
  expiresAt: string;
  bookedDate?: string | null;
  bookedTimeSlot?: string | null;
  bookedAt?: string | null;
  createdAt: string;
  tenantName: string;
  address: string;
  description: string;
  tenantId?: number;
  durationHours?: number;
}

export interface QuoteRequestItem {
  id: number;
  secureToken: string;
  photoInstructions?: string;
  maxPhotos: number;
  status: 'PHOTO_REQUEST_PENDING' | 'SUBMITTED' | 'EXPIRED';
  expiresAt: string;
  residentComments?: string;
  submittedAt?: string;
  createdAt: string;
  tenantName: string;
  address: string;
  description: string;
  tenantId?: number;
  photos?: {
    id: number;
    name: string;
    previewUrl: string;
    sizeMB?: string;
    type?: string;
  }[];
}

export interface DashboardStats {
  stageCounts: Record<string, number>;
  totalJobs: number;
  staffWorkload: {
    userId: number;
    name: string;
    phone: string;
    email: string;
    role: string;
    color: string;
    activeJobs: number;
  }[];
  weeklyTrend: {
    day: string;
    date: string;
    quotes: number;
    bookedJobs: number;
    completed: number;
  }[];
  recentJobs: {
    id: number;
    jobNumber: string;
    title: string;
    section: string;
    tenantName: string;
    address: string;
    createdAt: string;
    staffName?: string;
    staffColor?: string;
  }[];
  pendingQuoteRequests: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
}
