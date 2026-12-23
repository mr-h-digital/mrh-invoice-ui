import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { InvoicePreview } from '../components/invoice/InvoicePreview';
import { InvoicePrintLayout } from '../components/invoice/InvoicePrintLayout';
import { usePrint } from '../hooks/usePrint';
import { useAuthStore } from '../store/authStore';
import { invoiceService } from '../services/invoiceService';
import type { Invoice } from '../types/invoice';

export function ClientInvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const clientId = useAuthStore((state) => state.user?.clientId);
  const [loadedInvoice, setLoadedInvoice] = useState<{ id: string; clientId: string; invoice: Invoice } | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const { print } = usePrint();

  useEffect(() => {
    if (!id || !clientId) return;
    let active = true;
    invoiceService.getClientInvoice(id, clientId)
      .then((invoice) => {
        if (active) {
          setLoadedInvoice({ id, clientId, invoice });
          setFailedKey(null);
        }
      })
      .catch(() => {
        if (active) {
          setFailedKey(`${clientId}:${id}`);
          toast.error('Unable to load this invoice');
        }
      });
    return () => { active = false; };
  }, [id, clientId]);

  const invoice = loadedInvoice && loadedInvoice.id === id && loadedInvoice.clientId === clientId
    ? loadedInvoice.invoice
    : null;
  const currentKey = `${clientId}:${id}`;

  if (!id || !clientId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4" role="alert">
        <p className="text-brand-muted">Invoice not found.</p>
        <Link to="/client-portal" className="text-lime hover:underline">Back to your portal</Link>
      </div>
    );
  }

  if (!invoice && failedKey === currentKey) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4" role="alert">
        <p className="text-brand-muted">Invoice could not be loaded.</p>
        <Link to="/client-portal" className="text-lime hover:underline">Back to your portal</Link>
      </div>
    );
  }

  if (!invoice) {
    return <div className="flex-1 flex items-center justify-center text-brand-muted" role="status">Loading invoice…</div>;
  }

  return (
    <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-3 mb-6 print:hidden">
          <Link to="/client-portal" className="inline-flex items-center gap-2 text-sm text-brand-muted hover:text-lime">
            <ArrowLeft size={16} /> Back to your portal
          </Link>
          <button onClick={print} className="inline-flex items-center gap-2 rounded-lg bg-lime px-4 py-2 text-sm font-semibold text-brand-dark hover:bg-lime-400">
            <Printer size={16} /> Print / Save PDF
          </button>
        </div>
        <div className="print:hidden">
          <InvoicePreview invoice={invoice} />
        </div>
        <div className="hidden print:block">
          <InvoicePrintLayout invoice={invoice} />
        </div>
      </div>
    </div>
  );
}
