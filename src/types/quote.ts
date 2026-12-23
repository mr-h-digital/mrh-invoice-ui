export type QuoteStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';

export interface QuoteLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  sortOrder: number;
}

export interface Quote {
  id: string;
  quoteNumber: string;
  requestId: string;
  requestTitle: string;
  status: QuoteStatus;
  quoteDate: string;
  expiryDate: string;
  description?: string;
  subtotal: number;
  discountAmount: number;
  vatEnabled: boolean;
  vatRate: number;
  vatAmount: number;
  total: number;
  terms?: string;
  adminNotes?: string;
  lineItems: QuoteLineItem[];
  createdAt: string;
  updatedAt: string;
}
