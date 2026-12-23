import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle, Save, Plus } from 'lucide-react';
import { serviceRequestService } from '../services/serviceRequestService';
import { quoteService } from '../services/quoteService';
import type { ServiceRequest, RequestStatus } from '../types/request';
import type { Quote } from '../types/quote';
import { RequestAttachmentList } from '../components/requests/RequestAttachmentList';
import { toast } from 'sonner';

const STATUS_CONFIG: Record<RequestStatus, { label: string; color: string; bg: string }> = {
  SUBMITTED:    { label: 'Submitted',    color: 'text-blue-300',   bg: 'bg-blue-900/30' },
  UNDER_REVIEW: { label: 'Under Review', color: 'text-purple-300', bg: 'bg-purple-900/30' },
  QUOTED:       { label: 'Quoted',       color: 'text-amber-300',  bg: 'bg-amber-900/30' },
  APPROVED:     { label: 'Approved',     color: 'text-lime-300',   bg: 'bg-lime-900/30' },
  REJECTED:     { label: 'Rejected',     color: 'text-red-300',    bg: 'bg-red-900/30' },
  COMPLETED:    { label: 'Completed',    color: 'text-cyan-300',   bg: 'bg-cyan-900/30' },
  CANCELLED:    { label: 'Cancelled',    color: 'text-slate-300',  bg: 'bg-slate-900/30' },
};

export function AdminRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [requestData, setRequest] = useState<ServiceRequest | null>(null);
  const [loadedRequestId, setLoadedRequestId] = useState<string | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [failedRequestId, setFailedRequestId] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [adminNotes, setAdminNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    serviceRequestService.getById(id)
      .then(async (response) => {
        if (!active) return;
        const req: ServiceRequest = response.data;
        setRequest(req);
        setLoadedRequestId(id);
        setFailedRequestId(null);
        setAdminNotes(req.adminNotes ?? '');
        setQuote(null);
        if (req.hasQuote) {
          try {
            const quoteResponse = await quoteService.getByRequestId(id);
            if (!active) return;
            const data = Array.isArray(quoteResponse.data) ? quoteResponse.data[0] : quoteResponse.data;
            setQuote(data ?? null);
          } catch {
            if (active) toast.error('Request loaded, but its linked quote could not be loaded');
          }
        }
      })
      .catch(() => {
        if (active) {
          setFailedRequestId(id);
          toast.error('Failed to load request');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id, retryCount]);

  const request = loadedRequestId === id ? requestData : null;
  const isLoading = loading || (Boolean(id) && loadedRequestId !== id && failedRequestId !== id);

  async function handleSaveNotes() {
    if (!id) return;
    setSavingNotes(true);
    try {
      await serviceRequestService.updateAdminNotes(id, adminNotes);
      setRequest((current) => current ? { ...current, adminNotes } : current);
      toast.success('Notes saved');
    } catch {
      toast.error('Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleStatusChange(status: RequestStatus) {
    if (!id) return;
    setUpdatingStatus(true);
    try {
      await serviceRequestService.updateStatus(id, status);
      setRequest((r) => r ? { ...r, status } : r);
      toast.success(`Status updated to ${STATUS_CONFIG[status].label}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-brand-muted animate-pulse">Loading request…</p>
      </div>
    );
  }

  if (!request) {
    if (failedRequestId === id) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <p className="text-red-300" role="alert">Request could not be loaded.</p>
          <button type="button" onClick={() => { setLoading(true); setFailedRequestId(null); setRetryCount((count) => count + 1); }} className="rounded-lg bg-slate-700 px-4 py-2 text-white hover:bg-slate-600">
            Retry
          </button>
        </div>
      );
    }
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-brand-muted">Request not found.</p>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[request.status];
  const statuses: RequestStatus[] = ['SUBMITTED', 'UNDER_REVIEW', 'QUOTED', 'APPROVED', 'REJECTED', 'COMPLETED', 'CANCELLED'];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <button onClick={() => navigate('/admin/requests')} className="flex items-center gap-2 text-slate-400 hover:text-white transition mb-4 text-sm">
          <ArrowLeft size={16} /> Back to Requests
        </button>
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono text-lime-400 font-semibold">{request.requestNumber}</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${statusCfg.bg} ${statusCfg.color}`}>
                {statusCfg.label}
              </span>
              {request.hasQuote && (
                <span className="px-2 py-1 rounded text-xs font-medium bg-amber-900/30 text-amber-300">Has Quote</span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">{request.title}</h1>
            <p className="text-slate-400 text-sm mt-1">{request.clientName} · {request.serviceType.replace(/_/g, ' ')}</p>
          </div>
          {!request.hasQuote ? (
            <button
              onClick={() => navigate(`/admin/quotes/new?requestId=${id}`)}
              className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-4 py-2 rounded-lg hover:bg-lime-400 transition"
            >
              <Plus size={16} /> Create Quote
            </button>
          ) : quote ? (
            <button
              onClick={() => navigate(`/admin/quotes/${quote.id}`)}
              className="flex items-center gap-2 bg-amber-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-amber-500 transition"
            >
              <FileText size={16} /> View Quote ({quote.quoteNumber})
            </button>
          ) : null}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><FileText size={16} className="text-lime-400" /> Request Details</h2>
              <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{request.description}</p>
              {request.clientNotes && (
                <div className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-600">
                  <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">Client Notes</p>
                  <p className="text-slate-300 text-sm">{request.clientNotes}</p>
                </div>
              )}
              <RequestAttachmentList requestId={request.id} attachments={request.attachments ?? []} />
            </div>

            {/* Admin Notes */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-3">Admin Notes</h2>
              <label htmlFor="request-admin-notes" className="sr-only">Admin notes</label>
              <textarea
                id="request-admin-notes"
                rows={5}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add internal notes, next steps, client communication history…"
                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-lime-500 transition resize-none text-sm"
              />
              <button
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="mt-3 flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition text-sm disabled:opacity-50"
              >
                <Save size={14} /> {savingNotes ? 'Saving…' : 'Save Notes'}
              </button>
            </div>
          </div>

          {/* Side panel */}
          <div className="space-y-6">
            {/* Meta */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
              <h2 className="text-white font-semibold">Details</h2>
              {[
                { label: 'Client', value: request.clientName },
                { label: 'Service Type', value: request.serviceType.replace(/_/g, ' ') },
                { label: 'Estimated Budget', value: request.estimatedBudget ? `R ${request.estimatedBudget.toLocaleString()}` : 'Not specified' },
                { label: 'Submitted', value: new Date(request.createdAt).toLocaleDateString('en-ZA') },
                { label: 'Last Updated', value: new Date(request.updatedAt).toLocaleDateString('en-ZA') },
                { label: 'View Count', value: String(request.viewCount) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">{label}</p>
                  <p className="text-slate-300 text-sm">{value}</p>
                </div>
              ))}
            </div>

            {/* Status Management */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-3">Update Status</h2>
              <div className="space-y-2">
                {statuses.map((s) => {
                  const cfg = STATUS_CONFIG[s];
                  const isActive = request.status === s;
                  return (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      disabled={isActive || updatingStatus}
                      aria-pressed={isActive}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition flex items-center gap-2 ${
                        isActive
                          ? `${cfg.bg} ${cfg.color} font-semibold cursor-default`
                          : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-40'
                      }`}
                    >
                      {isActive && <CheckCircle size={14} />}
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
