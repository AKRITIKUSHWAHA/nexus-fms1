import { Job } from './job.types';

export interface StaffWorkingHours {
  start: string;
  end: string;
}

export interface StaffBreakTime {
  start: string;
  end: string;
}

export interface CalendarStaffMember {
  id: number;
  staffCode: string;
  name: string;
  email: string;
  role: string;
  color: string;
  workingDays: string[];
  workingHours: StaffWorkingHours;
  breakTime?: StaffBreakTime;
  homeAddress?: string;
  homePostcode?: string;
}

export interface CalendarResponse {
  success: boolean;
  staffCount: number;
  staff: CalendarStaffMember[];
  count: number;
  data: Job[];
}

export interface DispatchJobPayload {
  workOrderId: number;
  assignedStaffId: number;
  scheduledDate: string;
  scheduledTimeSlot: string;
}

export interface AvailableSlot {
  slot: string;
  available: boolean;
  reason?: string;
}

export interface AvailabilityResult {
  date: string;
  staffId: number;
  availableSlots: string[];
  slots: AvailableSlot[];
}
