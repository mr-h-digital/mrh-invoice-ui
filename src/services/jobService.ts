import api from './api';
import type { Job, JobStatus } from '../types/job';

export const jobService = {
  getAll: (page = 0, size = 10) =>
    api.get<{ content: Job[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/jobs',
      { params: { page, size, sort: 'createdAt,desc' } },
    ),

  getMine: (page = 0, size = 100) =>
    api.get<{ content: Job[] }>('/jobs/my', { params: { page, size } }),

  getByStatus: (status: JobStatus, page = 0, size = 10) =>
    api.get<{ content: Job[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/jobs/by-status',
      { params: { status, page, size, sort: 'createdAt,desc' } },
    ),

  getById: (id: string) =>
    api.get<Job>(`/jobs/${id}`),

  getByQuoteId: (quoteId: string) =>
    api.get<Job>(`/jobs/quote/${quoteId}`),

  create: (data: {
    quoteId: string;
    title: string;
    description?: string;
    startDate: string;
    targetCompletionDate?: string;
    assignedTo?: string;
    adminNotes?: string;
  }) =>
    api.post<Job>('/jobs', data),

  update: (id: string, data: Partial<Pick<Job, 'title' | 'description' | 'startDate' | 'targetCompletionDate' | 'assignedTo' | 'adminNotes'>>) =>
    api.put<Job>(`/jobs/${id}`, data),

  updateStatus: (id: string, status: JobStatus) =>
    api.put<Job>(`/jobs/${id}/status`, null, { params: { status } }),

  updateAdminNotes: (id: string, notes: string) =>
    api.put<Job>(`/jobs/${id}/admin-notes`, notes),

  updateProgress: (id: string, percentage: number) =>
    api.put<Job>(`/jobs/${id}/progress`, null, { params: { percentage } }),

  markReadyForInvoicing: (id: string) =>
    api.put<Job>(`/jobs/${id}/ready-for-invoicing`),

  delete: (id: string) =>
    api.delete(`/jobs/${id}`),

  search: (query: string, status?: JobStatus, page = 0, size = 20) =>
    api.get<{ content: Job[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/jobs/search',
      { params: { q: query, status, page, size, sort: 'createdAt,desc' } },
    ),
};
