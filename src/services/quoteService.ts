import api from './api';
import type { Quote, QuoteStatus } from '../types/quote';

export const quoteService = {
  getAll: (page = 0, size = 10) =>
    api.get('/quotes', { params: { page, size } }),

  getByStatus: (status: QuoteStatus, page = 0, size = 10) =>
    api.get('/quotes/by-status', { params: { status, page, size } }),

  getById: (id: string) =>
    api.get(`/quotes/${id}`),

  getByRequestId: (requestId: string) =>
    api.get(`/quotes/request/${requestId}`),

  create: (data: {
    requestId: string;
    quoteDate: string;
    expiryDate: string;
    description?: string;
    subtotal: number;
    discountAmount?: number;
    vatEnabled?: boolean;
    vatRate?: number;
    terms?: string;
    adminNotes?: string;
  }) =>
    api.post('/quotes', data),

  update: (id: string, data: any) =>
    api.put(`/quotes/${id}`, data),

  updateStatus: (id: string, status: QuoteStatus) =>
    api.put(`/quotes/${id}/status`, null, { params: { status } }),

  delete: (id: string) =>
    api.delete(`/quotes/${id}`),

  search: (query: string) =>
    api.get('/quotes/search', { params: { q: query } }),
};
