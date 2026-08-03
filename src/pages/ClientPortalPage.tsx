import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plus, AlertCircle, CheckCircle, FileText, Briefcase,
  Eye, TrendingUp, RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { serviceRequestService } from '../services/serviceRequestService';
import { quoteService } from '../services/quoteService';
import { jobService } from '../services/jobService';
import type { ServiceRequest } from '../types/request';
import type { Quote } from '../types/quote';
import type { Job } from '../types/job';
import { toast } from 'sonner';

// Handles both array and paginated { content: [] } responses safely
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
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Loading your portal…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Welcome back</h1>
            <p className="text-slate-400 text-sm mt-0.5">{user?.email}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => loadAll(true)} disabled={refreshing}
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

      <div className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 space-y-6">

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map(({ label, value, color, sub }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                <p className="text-slate-400 text-sm">{label}</p>
                <p className="text-3xl font-bold mt-1 font-mono" style={{ color }}>{value}</p>
                <p className="text-slate-500 text-xs mt-1">{sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-slate-800/50 border border-slate-700 rounded-xl p-1">
            {tabs.map(({ id, label, icon: Icon, count }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  tab === id ? 'bg-lime text-brand-dark' : 'text-slate-400 hover:text-white'
                }`}>
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
                <span className={`px-1.5 py-0.5 rounded text-xs ${tab === id ? 'bg-brand-dark/30' : 'bg-slate-700 text-slate-400'}`}>{count}</span>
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

const statusColors: Record<RequestStatus, { bg: string; text: string; icon: React.ReactNode }> = {
  SUBMITTED: { bg: 'bg-blue-900/30', text: 'text-blue-300', icon: <Clock className="w-4 h-4" /> },
  UNDER_REVIEW: { bg: 'bg-purple-900/30', text: 'text-purple-300', icon: <AlertCircle className="w-4 h-4" /> },
  QUOTED: { bg: 'bg-amber-900/30', text: 'text-amber-300', icon: <AlertCircle className="w-4 h-4" /> },
  APPROVED: { bg: 'bg-lime-900/30', text: 'text-lime-300', icon: <CheckCircle className="w-4 h-4" /> },
  REJECTED: { bg: 'bg-red-900/30', text: 'text-red-300', icon: <AlertCircle className="w-4 h-4" /> },
  COMPLETED: { bg: 'bg-cyan-900/30', text: 'text-cyan-300', icon: <CheckCircle className="w-4 h-4" /> },
  CANCELLED: { bg: 'bg-slate-900/30', text: 'text-slate-300', icon: <AlertCircle className="w-4 h-4" /> },
};

export function ClientPortalPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'quoted' | 'approved'>('all');

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      if (!user?.clientId) {
        toast.error('User not authenticated');
        return;
      }

      const response = await serviceRequestService.getByClientId(user.clientId, 0, 50);
      setRequests(response.data);
    } catch (err: any) {
      console.error('Failed to load requests:', err);
      toast.error('Failed to load your requests');
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requests.filter((r) => {
    switch (filter) {
      case 'pending':
        return ['SUBMITTED', 'UNDER_REVIEW'].includes(r.status);
      case 'quoted':
        return r.status === 'QUOTED';
      case 'approved':
        return ['APPROVED', 'COMPLETED'].includes(r.status);
      default:
        return true;
    }
  });

  const stats = {
    total: requests.length,
    pending: requests.filter(r => ['SUBMITTED', 'UNDER_REVIEW'].includes(r.status)).length,
    quoted: requests.filter(r => r.status === 'QUOTED').length,
    completed: requests.filter(r => r.status === 'COMPLETED').length,
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">My Service Requests</h1>
            <p className="text-slate-400">Track your projects and receive quotes</p>
          </div>
          <button
            onClick={() => navigate('/new-request')}
            className="bg-lime-500 hover:bg-lime-600 text-slate-950 font-semibold px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            New Request
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Requests', value: stats.total },
              { label: 'Pending', value: stats.pending },
              { label: 'Quoted', value: stats.quoted },
              { label: 'Completed', value: stats.completed },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-800 border border-slate-700 rounded-lg p-4"
              >
                <p className="text-slate-400 text-sm">{stat.label}</p>
                <p className="text-2xl font-bold text-lime-400 mt-1">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          <div className="mb-6 flex gap-2 flex-wrap">
            {[
              { value: 'all' as const, label: 'All' },
              { value: 'pending' as const, label: 'Pending' },
              { value: 'quoted' as const, label: 'Quoted' },
              { value: 'approved' as const, label: 'Approved' },
            ].map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filter === f.value
                    ? 'bg-lime-500 text-slate-950'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Requests List */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-slate-400">Loading your requests...</div>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="w-12 h-12 text-slate-600 mb-3" />
              <p className="text-slate-400 mb-4">No requests found</p>
              <button
                onClick={() => navigate('/new-request')}
                className="bg-lime-500 hover:bg-lime-600 text-slate-950 font-semibold px-4 py-2 rounded-lg transition"
              >
                Create Your First Request
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((request, index) => {
                const statusInfo = statusColors[request.status];
                return (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-lime-500/50 transition cursor-pointer"
                    onClick={() => navigate(`/request/${request.id}`)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lime-400 font-mono text-sm font-semibold">
                            {request.requestNumber}
                          </span>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium flex items-center gap-1 ${statusInfo.bg} ${statusInfo.text}`}
                          >
                            {statusInfo.icon}
                            {request.status.replace(/_/g, ' ')}
                          </span>
                          {request.hasQuote && (
                            <span className="px-2 py-1 rounded text-xs font-medium bg-amber-900/30 text-amber-300">
                              Quote Available
                            </span>
                          )}
                        </div>
                        <h3 className="text-white font-semibold mb-1">{request.title}</h3>
                        <p className="text-slate-400 text-sm line-clamp-2">{request.description}</p>
                        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                          <span>Type: {request.serviceType.replace(/_/g, ' ')}</span>
                          {request.estimatedBudget && (
                            <span>Budget: R{request.estimatedBudget.toLocaleString()}</span>
                          )}
                          <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
