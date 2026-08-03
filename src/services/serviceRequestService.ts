import api from './api';
import type { ServiceRequest, ServiceType, RequestStatus } from '../types/request';

export const serviceRequestService = {
  getAll: (page = 0, size = 10) =>
    api.get('/service-requests', { params: { page, size } }),

  getByStatus: (status: RequestStatus, page = 0, size = 10) =>
    api.get('/service-requests/by-status', { params: { status, page, size } }),

  getByClientId: (clientId: string, page = 0, size = 10) =>
    api.get(`/service-requests/client/${clientId}`, { params: { page, size } }),

  getById: (id: string) =>
    api.get(`/service-requests/${id}`),

  create: (clientId: string, data: {
    serviceType: ServiceType;
    title: string;
    description: string;
    clientNotes?: string;
    estimatedBudget?: number;
    attachmentUrl?: string;
  }) =>
    api.post(`/service-requests/client/${clientId}`, data),

  update: (id: string, data: any) =>
    api.put(`/service-requests/${id}`, data),

  updateStatus: (id: string, status: RequestStatus) =>
    api.put(`/service-requests/${id}/status`, null, { params: { status } }),

  updateAdminNotes: (id: string, notes: string) =>
    api.put(`/service-requests/${id}/admin-notes`, notes),

  delete: (id: string) =>
    api.delete(`/service-requests/${id}`),

  search: (query: string) =>
    api.get('/service-requests/search', { params: { q: query } }),
};
