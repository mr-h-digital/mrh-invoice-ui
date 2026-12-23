import api from './api';
import type { Quote, QuoteStatus } from '../types/quote';

export const quoteService = {
  getAll: (page = 0, size = 10) =>
    api.get<{ content: Quote[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/quotes',
      { params: { page, size, sort: 'createdAt,desc' } },
    ),

  getMine: (page = 0, size = 100) =>
    api.get<{ content: Quote[] }>('/quotes/my', { params: { page, size } }),

  getByStatus: (status: QuoteStatus, page = 0, size = 10) =>
    api.get<{ content: Quote[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/quotes/by-status',
      { params: { status, page, size, sort: 'createdAt,desc' } },
    ),

  getById: (id: string) =>
    api.get<Quote>(`/quotes/${id}`),

  getByRequestId: (requestId: string) =>
    api.get<Quote>(`/quotes/request/${requestId}`),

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
    lineItems: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      sortOrder: number;
    }>;
  }) =>
    api.post<Quote>('/quotes', data),

  update: (id: string, data: {
    quoteDate: string;
    expiryDate: string;
    description?: string;
    subtotal: number;
    discountAmount?: number;
    vatEnabled?: boolean;
    vatRate?: number;
    terms?: string;
    adminNotes?: string;
    lineItems: Array<{
      description: string;
      quantity: number;
      unitPrice: number;
      sortOrder: number;
    }>;
  }) =>
    api.put<Quote>(`/quotes/${id}`, data),

  updateStatus: (id: string, status: QuoteStatus) =>
    api.put<Quote>(`/quotes/${id}/status`, null, { params: { status } }),

  respond: (id: string, status: Extract<QuoteStatus, 'ACCEPTED' | 'REJECTED'>) =>
    api.put<Quote>(`/quotes/${id}/client-decision`, null, { params: { status } }),

  delete: (id: string) =>
    api.delete(`/quotes/${id}`),

  search: (query: string, status?: QuoteStatus, page = 0, size = 20) =>
    api.get<{ content: Quote[]; totalElements: number; totalPages: number; currentPage: number; pageSize: number }>(
      '/quotes/search',
      { params: { q: query, status, page, size, sort: 'createdAt,desc' } },
    ),
};
