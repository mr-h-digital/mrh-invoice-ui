export type ServiceType = 'WEB_BUILDING' | 'APP_BUILDING' | 'WEB_DESIGN' | 'MOBILE_APP' | 'OTHER';
export type RequestStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'QUOTED' | 'APPROVED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED';

export interface ServiceRequestAttachment {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  requestNumber: string;
  clientId: string;
  clientName: string;
  serviceType: ServiceType;
  title: string;
  description: string;
  status: RequestStatus;
  adminNotes?: string;
  clientNotes?: string;
  estimatedBudget?: number;
  attachmentUrl?: string;
  attachments?: ServiceRequestAttachment[];
  viewCount: number;
  hasQuote: boolean;
  createdAt: string;
  updatedAt: string;
}
