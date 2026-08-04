import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, AlertCircle, CheckCircle, FileText, Briefcase,
  Eye, TrendingUp, RefreshCw, Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { serviceRequestService } from '../services/serviceRequestService';
import { quoteService } from '../services/quoteService';
import { jobService } from '../services/jobService';
import type { ServiceRequest } from '../types/request';
import type { Quote } from '../types/quote';
import type { Job } from '../types/job';
import { toast } from 'sonner';

// Pexels dark tech workspace — no download needed
const BG_URL = 'https://images.pexels.com/photos/1181271/pexels-photo-1181271.jpeg?auto=compress&cs=tinysrgb&w=1920';

function safeArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object' && Array.isArray((data as any).content)) return (data as any).content as T[];
  return [];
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

type Tab = 'requests' | 'quotes' | 'jobs';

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

  const [tab, setTab] = useState<Tab>('requests');
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [quotes, setQuotes]     = useState<Quote[]>([]);
  const [jobs, setJobs]         = useState<Job[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadAll(); }, []);

  async function loadAll(silent = false) {
    if (!user?.clientId) { toast.error('Not authenticated'); return; }
    if (!silent) setLoading(true); else setRefreshing(true);
    try {
      const [reqRes, quoteRes, jobRes] = await Promise.allSettled([
        serviceRequestService.getByClientId(user.clientId, 0, 100),
        quoteService.getAll(0, 100),
        jobService.getAll(0, 100),
      ]);

      const reqs = reqRes.status   === 'fulfilled' ? safeArray<ServiceRequest>(reqRes.value.data)  : [];
      const qts  = quoteRes.status === 'fulfilled' ? safeArray<Quote>(quoteRes.value.data)          : [];
      const jbs  = jobRes.status   === 'fulfilled' ? safeArray<Job>(jobRes.value.data)              : [];

      setRequests(reqs);
      // Filter quotes that belong to this client's requests
      const myRequestIds = new Set(reqs.map((r) => r.id));
      setQuotes(qts.filter((q) => myRequestIds.has(q.requestId)));
      setJobs(jbs);
    } catch {
      toast.error('Failed to load portal data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const kpis = [
    { label: 'Requests',  value: requests.length,                                  color: '#60A5FA', sub: `${requests.filter(r => ['SUBMITTED','UNDER_REVIEW'].includes(r.status)).length} active` },
    { label: 'Quotes',    value: quotes.length,                                     color: '#AADB1E', sub: `${quotes.filter(q => q.status === 'SENT').length} awaiting decision` },
    { label: 'Jobs',      value: jobs.length,                                       color: '#F59E0B', sub: `${jobs.filter(j => j.status === 'IN_PROGRESS').length} in progress` },
    { label: 'Completed', value: jobs.filter(j => j.status === 'COMPLETED').length, color: '#22C55E', sub: 'finished jobs' },
  ];

  const tabs: { id: Tab; label: string; icon: React.ElementType; count: number }[] = [
    { id: 'requests', label: 'Service Requests', icon: FileText,   count: requests.length },
    { id: 'quotes',   label: 'Quotes',           icon: TrendingUp, count: quotes.length },
    { id: 'jobs',     label: 'My Jobs',          icon: Briefcase,  count: jobs.length },
  ];

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center" style={{ background: '#0D0F12' }}>
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Loading your portal…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ background: '#0D0F12', position: 'relative' }}>

      {/* Pexels background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, backgroundImage: `url(${BG_URL})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.07, mixBlendMode: 'luminosity', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, backgroundImage: 'linear-gradient(rgba(170,219,30,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(170,219,30,.03) 1px, transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />

      {/* Hero header */}
      <div style={{ position: 'relative', zIndex: 1, padding: '28px 32px 24px', borderBottom: '1px solid rgba(170,219,30,.08)', background: 'linear-gradient(180deg, rgba(170,219,30,.04) 0%, transparent 100%)' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles size={12} color="#AADB1E" />
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, letterSpacing: 3, textTransform: 'uppercase' as const, color: '#AADB1E' }}>Client Zone</span>
            </div>
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 'clamp(20px, 3vw, 28px)', color: '#fff', margin: 0 }}>Welcome back</h1>
            <p style={{ color: 'rgba(232,237,245,.4)', fontSize: 13, marginTop: 3 }}>{user?.email}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => loadAll(true)} disabled={refreshing}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)', color: 'rgba(232,237,245,.55)', padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} /> Refresh
            </button>
            <button onClick={() => navigate('/new-request')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#AADB1E', border: 'none', color: '#0D0F12', padding: '8px 18px', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
              <Plus size={14} /> New Request
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto" style={{ position: 'relative', zIndex: 1 }}>
        <div className="max-w-5xl mx-auto p-6 space-y-5">

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Requests',  value: requests.length,                                  color: '#60A5FA', Icon: FileText,    sub: `${requests.filter(r => ['SUBMITTED','UNDER_REVIEW'].includes(r.status)).length} active` },
              { label: 'Quotes',    value: quotes.length,                                     color: '#AADB1E', Icon: TrendingUp,  sub: `${quotes.filter(q => q.status === 'SENT').length} awaiting decision` },
              { label: 'Jobs',      value: jobs.length,                                       color: '#F59E0B', Icon: Briefcase,   sub: `${jobs.filter(j => j.status === 'IN_PROGRESS').length} in progress` },
              { label: 'Completed', value: jobs.filter(j => j.status === 'COMPLETED').length, color: '#22C55E', Icon: CheckCircle, sub: 'finished jobs' },
            ].map(({ label, value, color, Icon, sub }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                style={{ background: 'rgba(22,24,29,0.85)', border: `1px solid ${color}18`, borderRadius: 14, padding: '18px 20px', backdropFilter: 'blur(12px)', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
                <div className="flex items-center justify-between mb-3">
                  <span style={{ fontSize: 11, color: 'rgba(232,237,245,.4)' }}>{label}</span>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={13} color={color} />
                  </div>
                </div>
                <p style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 32, color, margin: 0, lineHeight: 1 }}>{value}</p>
                <p style={{ fontSize: 11, color: 'rgba(232,237,245,.3)', marginTop: 5 }}>{sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, background: 'rgba(22,24,29,0.75)', border: '1px solid rgba(170,219,30,.08)', borderRadius: 12, padding: 4, backdropFilter: 'blur(8px)' }}>
            {[
              { id: 'requests' as Tab, label: 'Service Requests', icon: FileText,   count: requests.length },
              { id: 'quotes'   as Tab, label: 'Quotes',           icon: TrendingUp, count: quotes.length },
              { id: 'jobs'     as Tab, label: 'My Jobs',          icon: Briefcase,  count: jobs.length },
            ].map(({ id, label, icon: Icon, count }) => (
              <button key={id} onClick={() => setTab(id)}
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px 14px', borderRadius: 9, border: 'none', cursor: 'pointer', transition: 'all .2s', fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: tab === id ? 700 : 400,
                  background: tab === id ? '#AADB1E' : 'transparent', color: tab === id ? '#0D0F12' : 'rgba(232,237,245,.4)' }}>
                <Icon size={14} />
                <span className="hidden sm:inline">{label}</span>
                <span style={{ padding: '1px 6px', borderRadius: 20, fontSize: 11, background: tab === id ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.06)', color: tab === id ? '#0D0F12' : 'rgba(232,237,245,.35)' }}>{count}</span>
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
                      style={{ background: 'rgba(22,24,29,0.85)', border: '1px solid rgba(170,219,30,.08)', borderRadius: 14, padding: '20px 22px', backdropFilter: 'blur(8px)', transition: 'border-color .2s' }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(170,219,30,.25)')}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(170,219,30,.08)')}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="font-mono text-lime-400 text-sm font-semibold">{req.requestNumber}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.bg} ${s.text}`}>{req.status.replace(/_/g, ' ')}</span>
                            {req.hasQuote && <span className="px-2 py-0.5 rounded text-xs bg-amber-900/30 text-amber-300">Quote ready</span>}
                          </div>
                          <h3 className="text-white font-semibold mb-1">{req.title}</h3>
                          <p className="text-slate-400 text-sm line-clamp-2">{req.description}</p>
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
                ) : quotes.map((quote, i) => {
                  const s = quoteStatusStyle[quote.status] ?? quoteStatusStyle.SENT;
                  const isExpiring = quote.status === 'SENT' && new Date(quote.expiryDate) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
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
                      <div className="w-full bg-slate-700 rounded-full h-2.5 mb-3">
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

          </motion.div>
        </div>
      </div>
    </div>
  );
}
