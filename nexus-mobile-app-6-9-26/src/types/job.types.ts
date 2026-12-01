export type PipelineStage =
  | 'Quotes'
  | 'READY_TO_QUOTE'
  | 'Ready to Quote'
  | 'Completed Quotes'
  | 'Jobs Waiting Booking'
  | 'Jobs'
  | 'Completed Jobs'
  | 'Invoiced'
  | 'Invoice';

export type JobPriority = 'URGENT' | 'HIGH' | 'NORMAL' | 'LOW';

export type CancellationType = 'TENANT_CANCELLED' | 'TECHNICIAN_CANCELLED';

export type CompletionStatus = 'COMPLETED' | 'IN_PROGRESS' | 'PARTIALLY_COMPLETED' | 'NEED_FOLLOWUP';

export type MediaType = 'BEFORE' | 'AFTER' | 'RECEIPT' | 'OTHER';

export interface CompletionMedia {
  id: number;
  fileName: string;
  filePath: string;
  fileSize?: number;
  mimeType?: string;
  mediaType: MediaType;
  uploadedAt?: string;
}

export interface MaterialItem {
  id?: number;
  inventory_item_id?: number | null;
  inventoryItemId?: number | null;
  material_name?: string;
  materialName?: string;
  quantity: number;
  unit_cost?: number;
  unitCost?: number;
  total_cost?: number;
  totalCost?: number;
}

export interface CompletionReport {
  id?: number;
  completionId?: number;
  staffId?: number;
  staffName?: string;
  staffCode?: string;
  workReportSummary?: string;
  work_report_summary?: string;
  materialsUsed?: string;
  completionStatus?: CompletionStatus;
  completedAt?: string;
}

export interface Job {
  id: number;
  jobNumber: string;
  workOrderReference?: string | null;
  work_order_reference?: string | null;
  section: PipelineStage;
  title: string;
  tenantId?: number | null;
  tenantName: string;
  contactPhone: string;
  contactEmail?: string;
  address: string;
  description?: string;
  durationHours: number;
  priority: JobPriority;
  assignedStaffId?: number | null;
  assignedStaffIds?: number[];
  assignedStaffCode?: string | null;
  assignedStaffName?: string | null;
  assignedStaffColor?: string;
  managerName?: string | null;
  scheduledDate?: string | null;
  scheduledTimeSlot?: string | null;
  secureToken?: string;
  createdAt?: string;
  bookingStatus?: string | null;
  
  // Financials (Admin only, stripped for staff/office team by backend)
  quoteAmount?: number | null;
  totalMaterialCost?: number;
  revenue?: number;
  totalJobCost?: number;
  profit?: number;
  profitMargin?: string;

  // Cancellation
  cancellationType?: CancellationType | null;
  cancellationReason?: string | null;
  cancelledBy?: number | null;
  cancellerName?: string | null;
  cancelledAt?: string | null;
  previousAppointmentDate?: string | null;
  previousAppointmentTime?: string | null;

  // Evidence
  completionPhotos?: CompletionMedia[];
  completionReport?: CompletionReport | null;
  customerPhotos?: any[];
  customerPhotosCount?: number;
}

export interface JobCompletionEvidenceResponse {
  success: boolean;
  data: {
    workOrderId: number;
    jobNumber: string;
    title: string;
    pipelineStage: PipelineStage;
    report?: CompletionReport | null;
    photos: CompletionMedia[];
    materials: MaterialItem[];
  };
}

export interface CompleteJobPayload {
  completion_report: string;
  materials: MaterialItem[];
  beforePhotos?: { uri: string; name: string; type: string }[];
  afterPhotos: { uri: string; name: string; type: string }[];
  receipts?: { uri: string; name: string; type: string }[];
}

export interface CancelJobPayload {
  cancellationType: CancellationType;
  reason?: string;
  notes?: string;
  proof?: { uri: string; name: string; type: string } | null;
}
