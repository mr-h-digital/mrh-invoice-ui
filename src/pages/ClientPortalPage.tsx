import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, AlertCircle, CheckCircle, FileText, Briefcase,
  Eye, TrendingUp, RefreshCw, Sparkles, XCircle,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { serviceRequestService } from '../services/serviceRequestService';
import { quoteService } from '../services/quoteService';
import { jobService } from '../services/jobService';
import { invoiceService } from '../services/invoiceService';
import { RequestAttachmentList } from '../components/requests/RequestAttachmentList';
import { ConfirmDialog } from '../components/shared/ConfirmDialog';
import type { ServiceRequest } from '../types/request';
import type { Quote, QuoteStatus } from '../types/quote';
import type { Job } from '../types/job';
import type { Invoice } from '../types/invoice';
import { toast } from 'sonner';
import { fetchAllPages } from '../utils/fetchAllPages';

async function fetchPortalData(clientId: string) {
  const [reqRes, quoteRes, jobRes, invoiceRes] = await Promise.allSettled([
    fetchAllPages<ServiceRequest>((page, size) => serviceRequestService.getByClientId(clientId, page, size)),
    fetchAllPages<Quote>((page, size) => quoteService.getMine(page, size)),
    fetchAllPages<Job>((page, size) => jobService.getMine(page, size)),
    invoiceService.getClientInvoices(clientId),
  ]);

  return {
    requests: reqRes.status === 'fulfilled' ? reqRes.value : [],
    quotes: quoteRes.status === 'fulfilled' ? quoteRes.value : [],
    jobs: jobRes.status === 'fulfilled' ? jobRes.value : [],
    invoices: invoiceRes.status === 'fulfilled' ? invoiceRes.value : [],
    errors: [
      ...(reqRes.status === 'rejected' ? ['service requests'] : []),
      ...(quoteRes.status === 'rejected' ? ['quotes'] : []),
      ...(jobRes.status === 'rejected' ? ['jobs'] : []),
      ...(invoiceRes.status === 'rejected' ? ['invoices'] : []),
    ],
  };
}

const reqStatusStyle: Record<string, { bg: string; text: string }> = {
  SUBMITTED:    { bg: 'bg-blue-900/30',   text: 'text-blue-300' },
  UNDER_REVIEW: { bg: 'bg-purple-900/30', text: 'text-purple-300' },
  QUOTED:       { bg: 'bg-amber-900/30',  text: 'text-amber-300' },
  APPROVED:     { bg: 'bg-lime-900/30',   text: 'text-lime-300' },
  REJECTED:     { bg: 'bg-red-900/30',    text: 'text-red-300' },
  COMPLETED:    { bg: 'bg-cyan-900/30',   text: 'text-cyan-300' },
  CANCELLED:    { bg: 'bg-slate-900/30',  text: 'text-slate-400' },
};

const quoteStatusStyle: Record<string, { bg: string; text: string; label: string }> = {
  DRAFT:    { bg: 'bg-slate-800',     text: 'text-slate-400',  label: 'Draft' },
  SENT:     { bg: 'bg-blue-900/30',   text: 'text-blue-300',   label: 'Awaiting Decision' },
  ACCEPTED: { bg: 'bg-lime-900/30',   text: 'text-lime-300',   label: 'Accepted' },
  REJECTED: { bg: 'bg-red-900/30',    text: 'text-red-300',    label: 'Rejected' },
  EXPIRED:  { bg: 'bg-orange-900/30', text: 'text-orange-300', label: 'Expired' },
};

const jobStatusStyle: Record<string, { bg: string; text: string; label: string }> = {
  PENDING:     { bg: 'bg-slate-800',     text: 'text-slate-400', label: 'Pending' },
  IN_PROGRESS: { bg: 'bg-blue-900/30',   text: 'text-blue-300',  label: 'In Progress' },
  ON_HOLD:     { bg: 'bg-amber-900/30',  text: 'text-amber-300', label: 'On Hold' },
  COMPLETED:   { bg: 'bg-lime-900/30',   text: 'text-lime-300',  label: 'Completed' },
  CANCELLED:   { bg: 'bg-red-900/30',    text: 'text-red-300',   label: 'Cancelled' },
};

type Tab = 'requests' | 'quotes' | 'jobs' | 'invoices';
type ClientDecision = { quoteId: string; quoteNumber: string; status: Extract<QuoteStatus, 'ACCEPTED' | 'REJECTED'> };

function EmptyState({ icon: Icon, title, desc, action, actionLabel }: {
  icon: React.ElementType; title: string; desc: string; action?: () => void; actionLabel?: string;
}) {
  return (
    <div className="bg-slate-800/50 border border-dashed border-slate-700 rounded-xl p-12 text-center">
      <div className="w-12 h-12 bg-slate-700 rounded-xl flex items-center justify-center mx-auto mb-4">
        <Icon size={22} className="text-slate-500" />
      </div>
      <p className="text-white font-semibold mb-1">{title}</p>
      <p className="text-slate-500 text-sm mb-4">{desc}</p>
      {action && actionLabel && (
        <button onClick={action} className="bg-lime text-brand-dark font-semibold px-5 py-2 rounded-lg hover:bg-lime-400 transition text-sm">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ClientPortalPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const clientId = user?.clientId;

  const [tab, setTab] = useState<Tab>('requests');
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [quotes, setQuotes]     = useState<Quote[]>([]);
  const [jobs, setJobs]         = useState<Job[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nowMs] = useState(() => Date.now());
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [decision, setDecision] = useState<ClientDecision | null>(null);
  const [submittingDecision, setSubmittingDecision] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    let active = true;

    fetchPortalData(clientId)
      .then((data) => {
        if (!active) return;
        setRequests(data.requests);
        setQuotes(data.quotes);
        setJobs(data.jobs);
        setInvoices(data.invoices);
        setLoadErrors(data.errors);
      })
      .catch(() => {
        if (active) {
          setLoadErrors(['portal data']);
          toast.error('Failed to load portal data');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [clientId]);

  function refreshPortal() {
    if (!clientId) return;
    setRefreshing(true);
    fetchPortalData(clientId)
      .then((data) => {
        setRequests(data.requests);
        setQuotes(data.quotes);
        setJobs(data.jobs);
        setInvoices(data.invoices);
        setLoadErrors(data.errors);
      })
      .catch(() => {
        setLoadErrors(['portal data']);
        toast.error('Failed to load portal data');
      })
      .finally(() => setRefreshing(false));
  }

  const kpis = [
    { label: 'Requests',  value: requests.length,                                  color: '#60A5FA', sub: `${requests.filter(r => ['SUBMITTED','UNDER_REVIEW'].includes(r.status)).length} active` },
    { label: 'Quotes',    value: quotes.length,                                     color: '#AADB1E', sub: `${quotes.filter(q => q.status === 'SENT').length} awaiting decision` },
    { label: 'Jobs',      value: jobs.length,                                       color: '#F59E0B', sub: `${jobs.filter(j => j.status === 'IN_PROGRESS').length} in progress` },
    { label: 'Completed', value: jobs.filter(j => j.status === 'COMPLETED').length, color: '#22C55E', sub: 'finished jobs' },
    { label: 'Invoices',  value: invoices.length,                                   color: '#60A5FA', sub: `${invoices.filter(invoice => invoice.status === 'SENT' || invoice.status === 'OVERDUE').length} awaiting payment` },
  ];

  const tabs: { id: Tab; label: string; icon: React.ElementType; count: number }[] = [
    { id: 'requests', label: 'Service Requests', icon: FileText,   count: requests.length },
    { id: 'quotes',   label: 'Quotes',           icon: TrendingUp, count: quotes.length },
    { id: 'jobs',     label: 'My Jobs',          icon: Briefcase,  count: jobs.length },
    { id: 'invoices', label: 'Invoices',         icon: FileText,   count: invoices.length },
  ];

  async function confirmDecision() {
    if (!decision) return;
    setSubmittingDecision(true);
    try {
      await quoteService.respond(decision.quoteId, decision.status);
      setQuotes((current) => current.map((quote) =>
        quote.id === decision.quoteId ? { ...quote, status: decision.status } : quote));
      toast.success(`Quote ${decision.quoteNumber} ${decision.status === 'ACCEPTED' ? 'accepted' : 'declined'}`);
      setDecision(null);
    } catch {
      toast.error('Could not update this quote. Please refresh and try again.');
    } finally {
      setSubmittingDecision(false);
    }
  }

  if (!clientId) {
    return <div className="flex-1 flex items-center justify-center text-brand-muted" role="alert">Your client account is not linked to a portal profile.</div>;
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Loading your portal…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--app-page-background)', position: 'relative' }}>
      {/* Header */}
      <div style={{ position: 'relative', zIndex: 1, borderBottom: '1px solid rgba(170,219,30,.08)', background: 'linear-gradient(180deg,rgba(170,219,30,.05) 0%,transparent 100%)' }} className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={12} color="#AADB1E" />
              <span style={{ fontFamily: "'Space Mono',monospace", fontSize: 10, letterSpacing: 3, textTransform: 'uppercase' as const, color: '#AADB1E' }}>Client Zone</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Welcome back</h1>
            <p className="text-slate-400 text-sm mt-0.5">{user?.email}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={refreshPortal} disabled={refreshing}
              className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-300 px-4 py-2 rounded-lg transition text-sm disabled:opacity-50">
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
            </button>
            <button onClick={() => navigate('/new-request')}
              className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-4 py-2 rounded-lg hover:bg-lime-400 transition text-sm">
              <Plus size={16} /> New Request
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto" style={{ position: 'relative', zIndex: 1 }}>
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          {loadErrors.length > 0 && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-900/20 p-4 text-sm text-amber-200">
              <span>Some portal data could not be loaded: {loadErrors.join(', ')}. Other sections may still be available.</span>
              <button onClick={refreshPortal} disabled={refreshing} className="font-semibold underline underline-offset-4 disabled:opacity-50">Retry</button>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {kpis.map(({ label, value, color, sub }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                style={{ background: 'var(--app-surface-raised)', border: `1px solid ${color}20`, borderRadius: 14, padding: '18px 20px', backdropFilter: 'blur(12px)', boxShadow: '0 8px 32px rgba(0,0,0,.12)' }}>
                <p className="text-slate-400 text-xs mb-1">{label}</p>
                <p className="text-3xl font-bold mt-1" style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, color }}>{value}</p>
                <p className="text-slate-500 text-xs mt-1">{sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div role="group" aria-label="Portal sections" className="flex flex-wrap gap-1" style={{ background: 'var(--app-surface-glass)', border: '1px solid var(--app-border)', borderRadius: 12, padding: 4, backdropFilter: 'blur(8px)' }}>
            {tabs.map(({ id, label, icon: Icon, count }) => (
              <button key={id} onClick={() => setTab(id)} aria-pressed={tab === id} aria-label={`${label}, ${count}`}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px 14px', borderRadius: 9, border: 'none', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: tab === id ? 700 : 400,
                  background: tab === id ? '#AADB1E' : 'transparent', color: tab === id ? '#0D0F12' : 'var(--app-text-secondary)', transition: 'all .2s' }}>
                <Icon size={14} />
                <span className="hidden sm:inline">{label}</span>
                <span style={{ padding: '1px 6px', borderRadius: 20, fontSize: 11, background: tab === id ? 'rgba(0,0,0,.12)' : 'var(--app-badge-background)', color: tab === id ? '#0D0F12' : 'var(--app-text-secondary)' }}>{count}</span>
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

            {/* REQUESTS */}
            {tab === 'requests' && (
              <div className="space-y-3">
                {requests.length === 0 ? (
                  <EmptyState icon={FileText} title="No requests yet" desc="Submit a request and we'll get back to you with a quote." action={() => navigate('/new-request')} actionLabel="New Request" />
                ) : requests.map((req, i) => {
                  const s = reqStatusStyle[req.status] ?? reqStatusStyle.SUBMITTED;
                  return (
                    <motion.div key={req.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="bg-slate-800 border border-slate-700 hover:border-lime-500/40 rounded-xl p-5 transition">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="font-mono text-lime-400 text-sm font-semibold">{req.requestNumber}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.bg} ${s.text}`}>{req.status.replace(/_/g, ' ')}</span>
                            {req.hasQuote && <span className="px-2 py-0.5 rounded text-xs bg-amber-900/30 text-amber-300">Quote ready</span>}
                          </div>
                          <h3 className="text-white font-semibold mb-1">{req.title}</h3>
                          <p className="text-slate-400 text-sm line-clamp-2">{req.description}</p>
                          <RequestAttachmentList requestId={req.id} attachments={req.attachments ?? []} />
                          <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-500">
                            <span>{req.serviceType.replace(/_/g, ' ')}</span>
                            {req.estimatedBudget && <span>Budget: R{req.estimatedBudget.toLocaleString()}</span>}
                            <span>{new Date(req.createdAt).toLocaleDateString('en-ZA')}</span>
                          </div>
                        </div>
                        {req.hasQuote && (
                          <button onClick={() => setTab('quotes')} className="flex items-center gap-1 text-amber-400 hover:text-amber-300 text-sm transition">
                            <Eye size={14} /> View Quote
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* QUOTES */}
            {tab === 'quotes' && (
              <div className="space-y-3">
                {quotes.length === 0 ? (
                  <EmptyState icon={TrendingUp} title="No quotes yet" desc="Once we review your request, you'll receive a quote here." />
                ) : quotes.map((quote, i) => {
                  const expired = quote.status === 'SENT' && new Date(`${quote.expiryDate}T23:59:59`).getTime() < nowMs;
                  const visibleStatus = expired ? 'EXPIRED' : quote.status;
                  const s = quoteStatusStyle[visibleStatus] ?? quoteStatusStyle.SENT;
                  const isExpiring = quote.status === 'SENT' && !expired && new Date(quote.expiryDate).getTime() < nowMs + 3 * 24 * 60 * 60 * 1000;
                  return (
                    <motion.div key={quote.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                      <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="font-mono text-lime-400 text-sm font-semibold">{quote.quoteNumber}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.bg} ${s.text}`}>{s.label}</span>
                            {isExpiring && (
                              <span className="px-2 py-0.5 rounded text-xs bg-red-900/30 text-red-300 flex items-center gap-1">
                                <AlertCircle size={10} /> Expiring soon
                              </span>
                            )}
                          </div>
                          <h3 className="text-white font-semibold">{quote.requestTitle}</h3>
                          {quote.description && <p className="text-slate-400 text-sm mt-1 line-clamp-2">{quote.description}</p>}
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">Total</p>
                          <p className="text-lime-400 font-bold text-xl font-mono">R {quote.total.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</p>
                          <p className="text-xs text-slate-500 mt-1">Expires {new Date(quote.expiryDate).toLocaleDateString('en-ZA')}</p>
                        </div>
                      </div>
                      {quote.terms && (
                        <div className="pt-4 border-t border-slate-700">
                          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Terms</p>
                          <p className="text-slate-400 text-sm">{quote.terms}</p>
                        </div>
                      )}
                      {quote.lineItems?.length > 0 && (
                        <div className="pt-4 border-t border-slate-700">
                          <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Quote breakdown</p>
                          <div className="space-y-2">
                            {quote.lineItems.map((item) => (
                              <div key={item.id} className="flex justify-between gap-4 text-sm">
                                <span className="text-slate-300">{item.description} <span className="text-slate-500">× {item.quantity}</span></span>
                                <span className="shrink-0 font-mono text-slate-300">R {item.amount.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {quote.status === 'SENT' && !expired && (
                        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-700">
                          <button onClick={() => setDecision({ quoteId: quote.id, quoteNumber: quote.quoteNumber, status: 'ACCEPTED' })}
                            className="inline-flex items-center gap-2 rounded-lg bg-lime px-4 py-2 text-sm font-semibold text-brand-dark hover:bg-lime-400">
                            <CheckCircle size={15} /> Accept quote
                          </button>
                          <button onClick={() => setDecision({ quoteId: quote.id, quoteNumber: quote.quoteNumber, status: 'REJECTED' })}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-900/20">
                            <XCircle size={15} /> Decline
                          </button>
                          <a href={`mailto:info@mrhdigital.co.za?subject=${encodeURIComponent(`Question about quote ${quote.quoteNumber}`)}&body=${encodeURIComponent(`Hello Mr. H Digital,\n\nI would like to discuss quote ${quote.quoteNumber} for ${quote.requestTitle}.\n\n`)}`}
                            className="text-sm text-sky-300 underline underline-offset-4 hover:text-sky-200">
                            Discuss changes by email
                          </a>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* JOBS */}
            {tab === 'jobs' && (
              <div className="space-y-3">
                {jobs.length === 0 ? (
                  <EmptyState icon={Briefcase} title="No jobs yet" desc="Once a quote is accepted and work begins, you'll see job progress here." />
                ) : jobs.map((job, i) => {
                  const s = jobStatusStyle[job.status] ?? jobStatusStyle.PENDING;
                  return (
                    <motion.div key={job.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="font-mono text-lime-400 text-sm font-semibold">{job.jobNumber}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.bg} ${s.text}`}>{s.label}</span>
                            {job.readyForInvoicing && (
                              <span className="px-2 py-0.5 rounded text-xs bg-lime-900/30 text-lime-300 flex items-center gap-1">
                                <CheckCircle size={10} /> Ready to Invoice
                              </span>
                            )}
                          </div>
                          <h3 className="text-white font-semibold">{job.title}</h3>
                          {job.description && <p className="text-slate-400 text-sm mt-1 line-clamp-2">{job.description}</p>}
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">Progress</p>
                          <p className="text-lime-400 font-bold text-2xl font-mono">{job.percentageComplete}%</p>
                        </div>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2.5 mb-3" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={job.percentageComplete} aria-label={`Progress for ${job.title}`}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${job.percentageComplete}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
                          className="h-2.5 rounded-full bg-lime-500" />
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                        {job.startDate && <span>Started: {new Date(job.startDate).toLocaleDateString('en-ZA')}</span>}
                        {job.targetCompletionDate && <span>Target: {new Date(job.targetCompletionDate).toLocaleDateString('en-ZA')}</span>}
                        {job.assignedTo && <span>Assigned: {job.assignedTo}</span>}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* INVOICES */}
            {tab === 'invoices' && (
              <div className="space-y-3">
                {invoices.length === 0 ? (
                  <EmptyState icon={FileText} title="No invoices yet" desc="Invoices for your work will appear here." />
                ) : invoices.map((invoice) => {
                  const status = {
                    DRAFT: 'text-slate-300 bg-slate-700',
                    SENT: 'text-blue-200 bg-blue-900/40',
                    PAID: 'text-lime-200 bg-lime-900/40',
                    OVERDUE: 'text-red-200 bg-red-900/40',
                  }[invoice.status];
                  return (
                    <div key={invoice.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-slate-800 p-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-mono font-semibold text-lime-300">{invoice.invoiceNumber}</h3>
                          <span className={`rounded px-2 py-0.5 text-xs ${status}`}>{invoice.status}</span>
                        </div>
                        <p className="mt-1 text-sm text-slate-400">Issued {new Date(invoice.issueDate).toLocaleDateString('en-ZA')} · Due {new Date(invoice.dueDate).toLocaleDateString('en-ZA')}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="font-mono text-lg font-semibold text-white">R {invoice.total.toLocaleString('en-ZA', { minimumFractionDigits: 2 })}</p>
                        <button onClick={() => navigate(`/client-invoices/${invoice.id}`)} className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-200 hover:border-lime-500 hover:text-lime-300">
                          View / Print
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </motion.div>
        </div>
      </div>
      <ConfirmDialog
        open={decision !== null}
        onClose={() => !submittingDecision && setDecision(null)}
        onConfirm={confirmDecision}
        title={decision?.status === 'ACCEPTED' ? 'Accept this quote?' : 'Decline this quote?'}
        description={decision?.status === 'ACCEPTED'
          ? `Accept quote ${decision?.quoteNumber}? This confirms you want us to proceed with the quoted scope.`
          : `Decline quote ${decision?.quoteNumber}? You can contact support to discuss changes before making a decision.`}
        confirmLabel={decision?.status === 'ACCEPTED' ? 'Accept quote' : 'Decline quote'}
        variant={decision?.status === 'ACCEPTED' ? 'warning' : 'danger'}
        loading={submittingDecision}
      />
    </div>
  );
}
