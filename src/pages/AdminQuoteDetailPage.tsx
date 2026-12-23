import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Briefcase, CheckCircle, XCircle, Send, Plus, AlertTriangle } from 'lucide-react';
import { quoteService } from '../services/quoteService';
import type { Quote, QuoteStatus } from '../types/quote';
import { toast } from 'sonner';

const STATUS_CONFIG: Record<QuoteStatus, { label: string; color: string; bg: string }> = {
  DRAFT:    { label: 'Draft',    color: 'text-slate-300', bg: 'bg-slate-800' },
  SENT:     { label: 'Sent',     color: 'text-blue-300',  bg: 'bg-blue-900/30' },
  ACCEPTED: { label: 'Accepted', color: 'text-lime-300',  bg: 'bg-lime-900/30' },
  REJECTED: { label: 'Rejected', color: 'text-red-300',   bg: 'bg-red-900/30' },
  EXPIRED:  { label: 'Expired',  color: 'text-orange-300',bg: 'bg-orange-900/30' },
};

export function AdminQuoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [quoteData, setQuoteData] = useState<Quote | null>(null);
  const [loadedQuoteId, setLoadedQuoteId] = useState<string | null>(null);
  const [failedQuoteId, setFailedQuoteId] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    quoteService.getById(id)
      .then((res) => {
        if (active) {
          setQuoteData(res.data);
          setLoadedQuoteId(id);
          setFailedQuoteId(null);
        }
      })
      .catch(() => {
        if (active) {
          setFailedQuoteId(id);
          toast.error('Failed to load quote');
        }
      });
    return () => { active = false; };
  }, [id, retryCount]);

  const quote = loadedQuoteId === id ? quoteData : null;
  const loading = Boolean(id) && !quote && failedQuoteId !== id;

  async function handleStatus(status: QuoteStatus) {
    if (!id) return;
    setUpdating(true);
    try {
      await quoteService.updateStatus(id, status);
      setQuoteData((q) => q ? { ...q, status } : q);
      toast.success(`Quote marked as ${STATUS_CONFIG[status].label}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return <div className="flex-1 flex items-center justify-center"><p className="text-brand-muted animate-pulse" role="status" aria-live="polite">Loading quote…</p></div>;
  if (!quote && failedQuoteId === id) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3">
        <p className="text-red-300" role="alert">Quote could not be loaded.</p>
        <button type="button" onClick={() => { setFailedQuoteId(null); setRetryCount((count) => count + 1); }} className="rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-600">
          Retry
        </button>
      </div>
    );
  }
  if (!quote) return <div className="flex-1 flex items-center justify-center"><p className="text-brand-muted">Quote not found.</p></div>;

  const cfg = STATUS_CONFIG[quote.status];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <button onClick={() => navigate('/admin/quotes')} className="flex items-center gap-2 text-slate-400 hover:text-white transition mb-4 text-sm">
          <ArrowLeft size={16} /> Back to Quotes
        </button>
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono text-lime-400 font-semibold">{quote.quoteNumber}</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
            </div>
            <h1 className="text-2xl font-bold text-white">{quote.requestTitle}</h1>
            <p className="text-slate-400 text-sm mt-1">
              Expires: {new Date(quote.expiryDate).toLocaleDateString('en-ZA')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {quote.status === 'DRAFT' && (
              <button onClick={() => handleStatus('SENT')} disabled={updating}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2 rounded-lg transition disabled:opacity-50">
                <Send size={16} /> Send to Client
              </button>
            )}
            {quote.status === 'SENT' && (
              <>
                <button onClick={() => handleStatus('ACCEPTED')} disabled={updating}
                  className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-4 py-2 rounded-lg hover:bg-lime-400 transition disabled:opacity-50">
                  <CheckCircle size={16} /> Mark Accepted
                </button>
                <button onClick={() => handleStatus('REJECTED')} disabled={updating}
                  className="flex items-center gap-2 bg-red-700 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-lg transition disabled:opacity-50">
                  <XCircle size={16} /> Mark Rejected
                </button>
              </>
            )}
            {quote.status === 'ACCEPTED' && (
              <button onClick={() => navigate(`/admin/jobs/new?quoteId=${id}`)}
                className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-4 py-2 rounded-lg hover:bg-lime-400 transition">
                <Plus size={16} /> Create Job
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            {quote.description && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <h2 className="text-white font-semibold mb-3">Scope</h2>
                <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{quote.description}</p>
              </div>
            )}

            {quote.lineItems?.length > 0 && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <h2 className="text-white font-semibold mb-4">Quoted Items</h2>
                <div className="space-y-3">
                  {quote.lineItems.map((item) => (
                    <div key={item.id} className="flex flex-wrap justify-between gap-3 border-b border-slate-700/60 pb-3 last:border-0 last:pb-0">
                      <div>
                        <p className="text-slate-200 text-sm">{item.description}</p>
                        <p className="text-slate-400 text-xs mt-1">{item.quantity} × R {item.unitPrice.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</p>
                      </div>
                      <p className="text-slate-200 text-sm font-mono">R {item.amount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financials */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-4">Financial Summary</h2>
              <div className="space-y-2 text-sm">
                {[
                  { label: 'Subtotal', value: `R ${quote.subtotal.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}` },
                  { label: 'Discount', value: `- R ${quote.discountAmount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}` },
                  ...(quote.vatEnabled ? [{ label: `VAT (${(quote.vatRate * 100).toFixed(0)}%)`, value: `R ${quote.vatAmount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}` }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-slate-400 border-b border-slate-700/50 pb-2">
                    <span>{label}</span><span className="font-mono">{value}</span>
                  </div>
                ))}
                <div className="flex justify-between text-white font-bold text-lg pt-1">
                  <span>Total</span>
                  <span className="font-mono text-lime-400">R {quote.total.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            {/* Terms */}
            {quote.terms && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <h2 className="text-white font-semibold mb-3">Terms & Conditions</h2>
                <p className="text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">{quote.terms}</p>
              </div>
            )}

            {/* Rejection warning */}
            {quote.status === 'REJECTED' && (
              <div className="bg-red-900/20 border border-red-700/50 rounded-xl p-5 flex gap-3">
                <AlertTriangle size={20} className="text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-300 font-semibold">Quote Rejected</p>
                  <p className="text-red-400/80 text-sm mt-1">The client has rejected this quote. Consider revising and creating a new quote for this request.</p>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
              <h2 className="text-white font-semibold">Details</h2>
              {[
                { label: 'Quote Number', value: quote.quoteNumber },
                { label: 'Status', value: cfg.label },
                { label: 'Quote Date', value: new Date(quote.quoteDate).toLocaleDateString('en-ZA') },
                { label: 'Expiry Date', value: new Date(quote.expiryDate).toLocaleDateString('en-ZA') },
                { label: 'Created', value: new Date(quote.createdAt).toLocaleDateString('en-ZA') },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">{label}</p>
                  <p className="text-slate-300 text-sm">{value}</p>
                </div>
              ))}
            </div>

            {/* Quick navigate */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-3">Linked</h2>
              <button onClick={() => navigate(`/admin/requests/${quote.requestId}`)}
                className="w-full text-left px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 text-sm transition flex items-center gap-2">
                <Briefcase size={14} className="text-lime-400" />
                View Service Request
              </button>
            </div>

            {/* Admin Notes */}
            {quote.adminNotes && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <h2 className="text-white font-semibold mb-2">Admin Notes</h2>
                <p className="text-slate-400 text-sm">{quote.adminNotes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
