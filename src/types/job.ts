export type JobStatus = 'PENDING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

export interface Job {
  id: string;
  jobNumber: string;
  quoteId: string;
  quoteNumber: string;
  requestId: string;
  requestTitle: string;
  title: string;
  description?: string;
  status: JobStatus;
  startDate: string;
  endDate?: string;
  targetCompletionDate?: string;
  assignedTo?: string;
  adminNotes?: string;
  percentageComplete: number;
  readyForInvoicing: boolean;
  createdAt: string;
  updatedAt: string;
}
