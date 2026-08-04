import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, FileText, Briefcase, Users, CheckCircle, Clock } from 'lucide-react';
import { serviceRequestService } from '../services/serviceRequestService';
import { quoteService } from '../services/quoteService';
import { jobService } from '../services/jobService';
import api from '../services/api';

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
  const [revenue, setRevenue] = useState({ total: 0, paid: 0, outstanding: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
      setLoading(true);
      const [reqRes, quoteRes, jobRes] = await Promise.all([
        serviceRequestService.getAll(0, 200),
        quoteService.getAll(0, 200),
        jobService.getAll(0, 200),
      ]);

      const requests = reqRes.data?.content ?? reqRes.data ?? [];
      const quotes   = quoteRes.data?.content ?? quoteRes.data ?? [];
      const jobs     = jobRes.data?.content ?? jobRes.data ?? [];

      // Request status counts
      const reqByStatus: Record<string, number> = {};
      requests.forEach((r: any) => { reqByStatus[r.status] = (reqByStatus[r.status] ?? 0) + 1; });
      setRequestCounts({ total: requests.length, byStatus: reqByStatus });

      // Quote status counts + revenue
      const qByStatus: Record<string, number> = {};
      let total = 0, paid = 0, outstanding = 0;
      quotes.forEach((q: any) => {
        qByStatus[q.status] = (qByStatus[q.status] ?? 0) + 1;
        total += q.total ?? 0;
        if (q.status === 'ACCEPTED') paid += q.total ?? 0;
        if (q.status === 'SENT') outstanding += q.total ?? 0;
      });
      setQuoteCounts({ total: quotes.length, byStatus: qByStatus });
      setRevenue({ total, paid, outstanding });

      // Job status counts
      const jByStatus: Record<string, number> = {};
      jobs.forEach((j: any) => { jByStatus[j.status] = (jByStatus[j.status] ?? 0) + 1; });
      setJobCounts({ total: jobs.length, byStatus: jByStatus });

    } catch {
      // silently degrade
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

          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Requests"     value={requestCounts.total} sub="All time" icon={Users}    color="#60A5FA" delay={0}    />
            <KpiCard label="Total Quotes"        value={quoteCounts.total}   sub="All time" icon={FileText} color="#AADB1E" delay={0.08} />
            <KpiCard label="Active Jobs"         value={jobCounts.byStatus['IN_PROGRESS'] ?? 0} sub="In progress" icon={Briefcase} color="#F59E0B" delay={0.16} />
            <KpiCard label="Completed Jobs"      value={jobCounts.byStatus['COMPLETED'] ?? 0}   sub="All time"   icon={CheckCircle} color="#22C55E" delay={0.24} />
          </div>

          {/* Revenue */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <KpiCard label="Quote Pipeline"    value={fmt(revenue.total)}       sub="Total quote value" icon={TrendingUp} color="#AADB1E" delay={0.1} />
            <KpiCard label="Accepted Value"    value={fmt(revenue.paid)}        sub="Accepted quotes"   icon={CheckCircle} color="#22C55E" delay={0.15} />
            <KpiCard label="Pending Decision"  value={fmt(revenue.outstanding)} sub="Sent quotes awaiting response" icon={Clock} color="#60A5FA" delay={0.2} />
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
