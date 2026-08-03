import api from './api';
import type { Job, JobStatus } from '../types/job';

export const jobService = {
  getAll: (page = 0, size = 10) =>
    api.get('/jobs', { params: { page, size } }),

  getByStatus: (status: JobStatus, page = 0, size = 10) =>
    api.get('/jobs/by-status', { params: { status, page, size } }),

  getById: (id: string) =>
    api.get(`/jobs/${id}`),

  getByQuoteId: (quoteId: string) =>
    api.get(`/jobs/quote/${quoteId}`),

  create: (data: {
    quoteId: string;
    title: string;
    description?: string;
    startDate: string;
    targetCompletionDate?: string;
    assignedTo?: string;
    adminNotes?: string;
  }) =>
    api.post('/jobs', data),

  update: (id: string, data: any) =>
    api.put(`/jobs/${id}`, data),

  updateStatus: (id: string, status: JobStatus) =>
    api.put(`/jobs/${id}/status`, null, { params: { status } }),

  updateProgress: (id: string, percentage: number) =>
    api.put(`/jobs/${id}/progress`, null, { params: { percentage } }),

  markReadyForInvoicing: (id: string) =>
    api.put(`/jobs/${id}/ready-for-invoicing`),

  delete: (id: string) =>
    api.delete(`/jobs/${id}`),

  search: (query: string) =>
    api.get('/jobs/search', { params: { q: query } }),
};
