import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Calculator } from 'lucide-react';
import { quoteService } from '../services/quoteService';
import { serviceRequestService } from '../services/serviceRequestService';
import type { ServiceRequest } from '../types/request';
import { toast } from 'sonner';

interface LineItem {
  id: number;
  description: string;
  quantity: number;
  unitPrice: number;
}

function today() { return new Date().toISOString().slice(0, 10); }
function plusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function AdminNewQuotePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestId = searchParams.get('requestId') ?? '';

  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [quoteDate, setQuoteDate] = useState(today());
  const [expiryDate, setExpiryDate] = useState(plusDays(30));
  const [description, setDescription] = useState('');
  const [terms, setTerms] = useState('50% deposit required to commence. Balance due upon completion.');
  const [adminNotes, setAdminNotes] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [vatEnabled, setVatEnabled] = useState(true);
  const vatRate = 0.15;
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { id: 1, description: '', quantity: 1, unitPrice: 0 },
  ]);

  useEffect(() => {
    if (requestId) {
      serviceRequestService.getById(requestId)
        .then((r) => {
          setRequest(r.data);
          setDescription(r.data.title);
        })
        .catch(() => toast.error('Failed to load request'));
    }
  }, [requestId]);

  const subtotal = lineItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  const afterDiscount = subtotal - discountAmount;
  const vatAmount = vatEnabled ? afterDiscount * vatRate : 0;
  const total = afterDiscount + vatAmount;

  function addLine() {
    setLineItems((prev) => [...prev, { id: Date.now(), description: '', quantity: 1, unitPrice: 0 }]);
  }

  function removeLine(id: number) {
    setLineItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateLine(id: number, field: keyof Omit<LineItem, 'id'>, value: string | number) {
    setLineItems((prev) => prev.map((i) => i.id === id ? { ...i, [field]: value } : i));
  }

  async function handleSave() {
    if (!requestId) { toast.error('No request linked'); return; }
    if (lineItems.every((i) => !i.description)) { toast.error('Add at least one line item'); return; }
    if (lineItems.some((i) => i.description.trim() && (i.quantity <= 0 || i.unitPrice < 0))) {
      toast.error('Each quote item needs a positive quantity and a non-negative price');
      return;
    }
    if (discountAmount < 0 || discountAmount > subtotal) {
      toast.error('Discount must be between zero and the subtotal');
      return;
    }
    setSaving(true);
    try {
      const res = await quoteService.create({
        requestId,
        quoteDate,
        expiryDate,
        description,
        subtotal,
        discountAmount,
        vatEnabled,
        vatRate,
        terms,
        adminNotes,
        lineItems: lineItems
          .filter((item) => item.description.trim())
          .map(({ description: itemDescription, quantity, unitPrice }, sortOrder) => ({
            description: itemDescription.trim(),
            quantity,
            unitPrice,
            sortOrder,
          })),
      });
      toast.success('Quote created');
      navigate(`/admin/quotes/${res.data.id}`);
    } catch {
      toast.error('Failed to create quote');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white transition mb-4 text-sm">
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className="text-2xl font-bold text-white">New Quote</h1>
        {request && <p className="text-slate-400 text-sm mt-1">For request: <span className="text-lime-400 font-mono">{request.requestNumber}</span> — {request.title}</p>}
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dates & Description */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
              <h2 className="text-white font-semibold">Quote Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="quote-date" className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Quote Date</label>
                  <input id="quote-date" type="date" value={quoteDate} onChange={(e) => setQuoteDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition" />
                </div>
                <div>
                  <label htmlFor="quote-expiry-date" className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Expiry Date</label>
                  <input id="quote-expiry-date" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition" />
                </div>
              </div>
              <div>
                <label htmlFor="quote-scope" className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Description / Scope Summary</label>
                <textarea id="quote-scope" rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of what this quote covers…"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition resize-none" />
              </div>
            </div>

            {/* Line Items */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white font-semibold">Line Items</h2>
                <button onClick={addLine} className="flex items-center gap-1 text-lime-400 hover:text-lime-300 text-sm transition">
                  <Plus size={14} /> Add Item
                </button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-12 gap-2 text-xs text-slate-500 uppercase tracking-wider px-1">
                  <span className="col-span-6">Description</span>
                  <span className="col-span-2 text-right">Qty</span>
                  <span className="col-span-2 text-right">Unit Price</span>
                  <span className="col-span-2 text-right">Total</span>
                </div>
                {lineItems.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      value={item.description}
                      aria-label={`Description for quote item ${lineItems.indexOf(item) + 1}`}
                      onChange={(e) => updateLine(item.id, 'description', e.target.value)}
                      placeholder="Item description"
                      className="col-span-6 bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-lime-500 transition"
                    />
                    <input
                      type="number" min="1" value={item.quantity}
                      aria-label={`Quantity for quote item ${lineItems.indexOf(item) + 1}`}
                      onChange={(e) => updateLine(item.id, 'quantity', Number(e.target.value))}
                      className="col-span-2 bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white text-sm text-right focus:outline-none focus:border-lime-500 transition"
                    />
                    <input
                      type="number" min="0" step="0.01" value={item.unitPrice}
                      aria-label={`Unit price for quote item ${lineItems.indexOf(item) + 1}`}
                      onChange={(e) => updateLine(item.id, 'unitPrice', Number(e.target.value))}
                      className="col-span-2 bg-slate-900 border border-slate-600 rounded px-2 py-1.5 text-white text-sm text-right focus:outline-none focus:border-lime-500 transition"
                    />
                    <div className="col-span-1 text-right text-slate-300 text-sm font-mono">
                      {(item.quantity * item.unitPrice).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}
                    </div>
                    <button onClick={() => removeLine(item.id)} aria-label={`Remove quote item ${lineItems.indexOf(item) + 1}`} className="col-span-1 flex justify-end p-2 text-slate-400 hover:text-red-400 transition">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Terms & Notes */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
              <div>
                <label htmlFor="quote-terms" className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Terms & Conditions</label>
                <textarea id="quote-terms" rows={3} value={terms} onChange={(e) => setTerms(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition resize-none" />
              </div>
              <div>
                <label htmlFor="quote-admin-notes" className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Admin Notes (internal)</label>
                <textarea id="quote-admin-notes" rows={2} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Internal notes not shown to client…"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition resize-none" />
              </div>
            </div>
          </div>

          {/* Totals sidebar */}
          <div className="space-y-6">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4 sticky top-6">
              <h2 className="text-white font-semibold flex items-center gap-2"><Calculator size={16} className="text-lime-400" /> Summary</h2>

              <div>
                <label htmlFor="quote-discount" className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Discount (R)</label>
                <input id="quote-discount" type="number" min="0" step="0.01" value={discountAmount}
                  onChange={(e) => setDiscountAmount(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition" />
              </div>

              <div className="flex items-center gap-3">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={vatEnabled} onChange={(e) => setVatEnabled(e.target.checked)} className="sr-only peer" aria-label="Apply VAT" />
                  <div className="w-9 h-5 bg-slate-600 peer-checked:bg-lime-500 rounded-full transition peer-checked:after:translate-x-4 after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                </label>
                <span className="text-slate-300 text-sm">VAT {(vatRate * 100).toFixed(0)}%</span>
              </div>

              <div className="border-t border-slate-700 pt-4 space-y-2 text-sm">
                {[
                  { label: 'Subtotal', value: subtotal },
                  { label: 'Discount', value: -discountAmount },
                  ...(vatEnabled ? [{ label: `VAT (${(vatRate * 100).toFixed(0)}%)`, value: vatAmount }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-slate-400">
                    <span>{label}</span>
                    <span className="font-mono">R {Math.abs(value).toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</span>
                  </div>
                ))}
                <div className="flex justify-between text-white font-bold text-base border-t border-slate-600 pt-2 mt-2">
                  <span>Total</span>
                  <span className="font-mono text-lime-400">R {total.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full bg-lime text-brand-dark font-semibold py-3 rounded-lg hover:bg-lime-400 transition disabled:opacity-50 mt-4"
              >
                {saving ? 'Saving…' : 'Create Quote'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
