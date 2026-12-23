import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, FileText, Briefcase, Users, CheckCircle, Clock } from 'lucide-react';
import { serviceRequestService } from '../services/serviceRequestService';
import { quoteService } from '../services/quoteService';
import { jobService } from '../services/jobService';
import api from '../services/api';
import type { ServiceRequest } from '../types/request';
import type { Quote } from '../types/quote';
import type { Job } from '../types/job';
import { fetchAllPages } from '../utils/fetchAllPages';

interface Counts { total: number; byStatus: Record<string, number> }

function StatusBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-400">{label}</span>
        <span className="text-slate-300 font-mono">{count} <span className="text-slate-600">({pct}%)</span></span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-1.5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-1.5 rounded-full"
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, color, delay }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="bg-slate-800 border border-slate-700 rounded-xl p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: color + '20', color }}>
          <Icon size={18} />
        </div>
      </div>
      <p className="text-slate-400 text-sm mb-1">{label}</p>
      <p className="text-white font-bold text-2xl font-mono">{value}</p>
      {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
    </motion.div>
  );
}

export function AnalyticsPage() {
  const [requestCounts, setRequestCounts] = useState<Counts>({ total: 0, byStatus: {} });
  const [quoteCounts, setQuoteCounts] = useState<Counts>({ total: 0, byStatus: {} });
  const [jobCounts, setJobCounts] = useState<Counts>({ total: 0, byStatus: {} });
  const [quoteValue, setQuoteValue] = useState({ total: 0, accepted: 0, pending: 0 });
  const [invoiceValue, setInvoiceValue] = useState({ total: 0, paid: 0, outstanding: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
      setLoading(true);
      setError('');
      const [requests, quotes, jobs, statsRes] = await Promise.all([
        fetchAllPages<ServiceRequest>((page, size) => serviceRequestService.getAll(page, size)),
        fetchAllPages<Quote>((page, size) => quoteService.getAll(page, size)),
        fetchAllPages<Job>((page, size) => jobService.getAll(page, size)),
        api.get<{ totalInvoiced: number; totalPaid: number; totalOutstanding: number }>('/dashboard/stats'),
      ]);

      // Request status counts
      const reqByStatus: Record<string, number> = {};
      requests.forEach((request) => { reqByStatus[request.status] = (reqByStatus[request.status] ?? 0) + 1; });
      setRequestCounts({ total: requests.length, byStatus: reqByStatus });

      // Quote status counts + revenue
      const qByStatus: Record<string, number> = {};
      let total = 0, accepted = 0, pending = 0;
      quotes.forEach((quote) => {
        qByStatus[quote.status] = (qByStatus[quote.status] ?? 0) + 1;
        total += quote.total ?? 0;
        if (quote.status === 'ACCEPTED') accepted += quote.total ?? 0;
        if (quote.status === 'SENT') pending += quote.total ?? 0;
      });
      setQuoteCounts({ total: quotes.length, byStatus: qByStatus });
      setQuoteValue({ total, accepted, pending });

      setInvoiceValue({
        total: statsRes.data.totalInvoiced,
        paid: statsRes.data.totalPaid,
        outstanding: statsRes.data.totalOutstanding,
      });

      // Job status counts
      const jByStatus: Record<string, number> = {};
      jobs.forEach((job) => { jByStatus[job.status] = (jByStatus[job.status] ?? 0) + 1; });
      setJobCounts({ total: jobs.length, byStatus: jByStatus });

    } catch {
      setError('Analytics could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  const fmt = (v: number) => `R ${v.toLocaleString('en-ZA', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <h1 className="text-3xl font-bold text-white mb-1">Analytics</h1>
        <p className="text-slate-400">Business overview and performance metrics</p>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {error && (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-900/20 p-4 text-sm text-red-200">
              <span>{error}</span>
              <button onClick={loadAll} disabled={loading} className="font-semibold underline underline-offset-4 disabled:opacity-50">Retry</button>
            </div>
          )}
          {loading && <p role="status" className="text-sm text-slate-400">Loading analytics…</p>}

          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Requests"     value={requestCounts.total} sub="All time" icon={Users}    color="#60A5FA" delay={0}    />
            <KpiCard label="Total Quotes"        value={quoteCounts.total}   sub="All time" icon={FileText} color="#AADB1E" delay={0.08} />
            <KpiCard label="Active Jobs"         value={jobCounts.byStatus['IN_PROGRESS'] ?? 0} sub="In progress" icon={Briefcase} color="#F59E0B" delay={0.16} />
            <KpiCard label="Completed Jobs"      value={jobCounts.byStatus['COMPLETED'] ?? 0}   sub="All time"   icon={CheckCircle} color="#22C55E" delay={0.24} />
          </div>

          {/* Revenue */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <KpiCard label="Quote Pipeline" value={fmt(quoteValue.total)} sub="Total quoted value" icon={TrendingUp} color="#AADB1E" delay={0.1} />
            <KpiCard label="Accepted Quotes" value={fmt(quoteValue.accepted)} sub="Accepted value—not payment received" icon={CheckCircle} color="#22C55E" delay={0.15} />
            <KpiCard label="Awaiting Decision" value={fmt(quoteValue.pending)} sub="Sent quotes awaiting response" icon={Clock} color="#60A5FA" delay={0.2} />
            <KpiCard label="All Invoice Value" value={fmt(invoiceValue.total)} sub="Includes draft invoices" icon={FileText} color="#AADB1E" delay={0.25} />
            <KpiCard label="Paid" value={fmt(invoiceValue.paid)} sub="Invoices marked paid" icon={CheckCircle} color="#22C55E" delay={0.3} />
            <KpiCard label="Outstanding" value={fmt(invoiceValue.outstanding)} sub="Sent and overdue invoices" icon={Clock} color="#F59E0B" delay={0.35} />
          </div>

          {/* Status breakdowns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Requests */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Users size={16} className="text-blue-400" /> Service Requests
                <span className="ml-auto text-slate-500 font-normal text-sm">{requestCounts.total} total</span>
              </h2>
              {[
                { key: 'SUBMITTED',    label: 'Submitted',    color: '#60A5FA' },
                { key: 'UNDER_REVIEW', label: 'Under Review', color: '#A78BFA' },
                { key: 'QUOTED',       label: 'Quoted',       color: '#F59E0B' },
                { key: 'APPROVED',     label: 'Approved',     color: '#AADB1E' },
                { key: 'COMPLETED',    label: 'Completed',    color: '#22C55E' },
                { key: 'REJECTED',     label: 'Rejected',     color: '#EF4444' },
              ].map(({ key, label, color }) => (
                <StatusBar key={key} label={label} count={requestCounts.byStatus[key] ?? 0} total={requestCounts.total} color={color} />
              ))}
            </div>

            {/* Quotes */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <FileText size={16} className="text-lime-400" /> Quotes
                <span className="ml-auto text-slate-500 font-normal text-sm">{quoteCounts.total} total</span>
              </h2>
              {[
                { key: 'DRAFT',    label: 'Draft',    color: '#64748B' },
                { key: 'SENT',     label: 'Sent',     color: '#60A5FA' },
                { key: 'ACCEPTED', label: 'Accepted', color: '#22C55E' },
                { key: 'REJECTED', label: 'Rejected', color: '#EF4444' },
                { key: 'EXPIRED',  label: 'Expired',  color: '#F59E0B' },
              ].map(({ key, label, color }) => (
                <StatusBar key={key} label={label} count={quoteCounts.byStatus[key] ?? 0} total={quoteCounts.total} color={color} />
              ))}
            </div>

            {/* Jobs */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Briefcase size={16} className="text-amber-400" /> Jobs
                <span className="ml-auto text-slate-500 font-normal text-sm">{jobCounts.total} total</span>
              </h2>
              {[
                { key: 'PENDING',     label: 'Pending',     color: '#64748B' },
                { key: 'IN_PROGRESS', label: 'In Progress', color: '#60A5FA' },
                { key: 'ON_HOLD',     label: 'On Hold',     color: '#F59E0B' },
                { key: 'COMPLETED',   label: 'Completed',   color: '#22C55E' },
                { key: 'CANCELLED',   label: 'Cancelled',   color: '#EF4444' },
              ].map(({ key, label, color }) => (
                <StatusBar key={key} label={label} count={jobCounts.byStatus[key] ?? 0} total={jobCounts.total} color={color} />
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
