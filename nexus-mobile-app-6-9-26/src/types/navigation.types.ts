import { Job } from './job.types';

export type RootStackParamList = {
  Auth: undefined;
  TechnicianApp: undefined;
  OfficeApp: undefined;
  AdminApp: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
};

export type TechTabParamList = {
  MyJobs: undefined;
  Schedule: undefined;
  CompletedHistory: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type TechStackParamList = {
  TechTabs: undefined;
  JobDetail: { jobId: number };
  CompleteJob: { job: Job };
  CancelJob: { job: Job };
  EditEvidence: { jobId: number; jobTitle: string };
  Notifications: undefined;
};

export type OfficeTabParamList = {
  Bookings: undefined;
  Calendar: undefined;
  BookingLinks: undefined;
  QuoteRequests: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type OfficeStackParamList = {
  OfficeMain: undefined;
  Notifications: undefined;
};

export type AdminStackParamList = {
  AdminMain: undefined;
  Notifications: undefined;
};

export type AdminTabParamList = {
  Dashboard: undefined;
  Pipeline: undefined;
  Calendar: undefined;
  Inventory: undefined;
  Staff: undefined;
  Tenants: undefined;
  Notifications: undefined;
  Profile: undefined;
};
