import api from './api';
import type { ServiceRequest, ServiceRequestAttachment, ServiceType, RequestStatus } from '../types/request';

export const serviceRequestService = {
  getAll: (page = 0, size = 10) =>
    api.get<{ content: ServiceRequest[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/service-requests',
      { params: { page, size, sort: 'createdAt,desc' } },
    ),

  getByStatus: (status: RequestStatus, page = 0, size = 10) =>
    api.get<{ content: ServiceRequest[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/service-requests/by-status',
      { params: { status, page, size, sort: 'createdAt,desc' } },
    ),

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
  }, files: File[] = []) => {
    const url = `/service-requests/client/${clientId}`;
    if (files.length === 0) return api.post<ServiceRequest>(url, data);

    const formData = new FormData();
    formData.append('request', new Blob([JSON.stringify(data)], { type: 'application/json' }));
    files.forEach((file) => formData.append('files', file, file.name));
    return api.post<ServiceRequest>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  downloadAttachment: async (requestId: string, attachment: ServiceRequestAttachment) => {
    const response = await api.get<Blob>(
      `/service-requests/${requestId}/attachments/${attachment.id}`,
      { responseType: 'blob' }
    );
    const objectUrl = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = attachment.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  },

  update: (id: string, data: Partial<Pick<ServiceRequest, 'title' | 'description' | 'serviceType' | 'clientNotes' | 'estimatedBudget' | 'attachmentUrl'>>) =>
    api.put(`/service-requests/${id}`, data),

  updateStatus: (id: string, status: RequestStatus) =>
    api.put(`/service-requests/${id}/status`, null, { params: { status } }),

  updateAdminNotes: (id: string, notes: string) =>
    api.put(`/service-requests/${id}/admin-notes`, notes),

  delete: (id: string) =>
    api.delete(`/service-requests/${id}`),

  search: (query: string, status?: RequestStatus, page = 0, size = 20) =>
    api.get<{ content: ServiceRequest[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/service-requests/search',
      { params: { q: query, status, page, size, sort: 'createdAt,desc' } },
    ),
};
