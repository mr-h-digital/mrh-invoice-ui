import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, CheckCircle, FileText } from 'lucide-react';
import { jobService } from '../services/jobService';
import type { Job, JobStatus } from '../types/job';
import { toast } from 'sonner';

const STATUS_CONFIG: Record<JobStatus, { label: string; color: string; bg: string }> = {
  PENDING:     { label: 'Pending',      color: 'text-slate-300',  bg: 'bg-slate-800' },
  IN_PROGRESS: { label: 'In Progress',  color: 'text-blue-300',   bg: 'bg-blue-900/30' },
  ON_HOLD:     { label: 'On Hold',      color: 'text-amber-300',  bg: 'bg-amber-900/30' },
  COMPLETED:   { label: 'Completed',    color: 'text-lime-300',   bg: 'bg-lime-900/30' },
  CANCELLED:   { label: 'Cancelled',    color: 'text-red-300',    bg: 'bg-red-900/30' },
};

export function AdminJobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [progress, setProgress] = useState(0);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (id) load(id);
  }, [id]);

  async function load(jobId: string) {
    try {
      setLoading(true);
      const res = await jobService.getById(jobId);
      const j: Job = res.data;
      setJob(j);
      setProgress(j.percentageComplete);
      setAdminNotes(j.adminNotes ?? '');
    } catch {
      toast.error('Failed to load job');
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(status: JobStatus) {
    if (!id) return;
    setUpdatingStatus(true);
    try {
      await jobService.updateStatus(id, status);
      setJob((j) => j ? { ...j, status } : j);
      toast.success(`Status updated to ${STATUS_CONFIG[status].label}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleProgressSave() {
    if (!id) return;
    setUpdatingProgress(true);
    try {
      await jobService.updateProgress(id, progress);
      setJob((j) => j ? { ...j, percentageComplete: progress } : j);
      toast.success('Progress updated');
    } catch {
      toast.error('Failed to update progress');
    } finally {
      setUpdatingProgress(false);
    }
  }

  async function handleSaveNotes() {
    if (!id || !job) return;
    setSavingNotes(true);
    try {
      await jobService.update(id, { adminNotes });
      toast.success('Notes saved');
    } catch {
      toast.error('Failed to save notes');
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleMarkReady() {
    if (!id) return;
    try {
      await jobService.markReadyForInvoicing(id);
      setJob((j) => j ? { ...j, readyForInvoicing: true } : j);
      toast.success('Marked as ready for invoicing');
    } catch {
      toast.error('Failed to update');
    }
  }

  if (loading) return <div className="flex-1 flex items-center justify-center"><p className="text-brand-muted animate-pulse">Loading…</p></div>;
  if (!job) return <div className="flex-1 flex items-center justify-center"><p className="text-brand-muted">Job not found.</p></div>;

  const cfg = STATUS_CONFIG[job.status];
  const statuses: JobStatus[] = ['PENDING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <button onClick={() => navigate('/admin/jobs')} className="flex items-center gap-2 text-slate-400 hover:text-white transition mb-4 text-sm">
          <ArrowLeft size={16} /> Back to Jobs
        </button>
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono text-lime-400 font-semibold">{job.jobNumber}</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
              {job.readyForInvoicing && (
                <span className="px-2 py-1 rounded text-xs font-medium bg-lime-900/30 text-lime-300 flex items-center gap-1">
                  <CheckCircle size={12} /> Ready to Invoice
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-white">{job.title}</h1>
            <p className="text-slate-400 text-sm mt-1">{job.requestTitle}</p>
          </div>
          {!job.readyForInvoicing && job.status === 'COMPLETED' && (
            <button onClick={handleMarkReady}
              className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-4 py-2 rounded-lg hover:bg-lime-400 transition">
              <FileText size={16} /> Mark Ready for Invoicing
            </button>
          )}
          {job.readyForInvoicing && (
            <button onClick={() => navigate('/invoices/new')}
              className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold px-4 py-2 rounded-lg transition">
              <FileText size={16} /> Create Invoice
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2 space-y-6">
            {/* Progress */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-4">Progress</h2>
              <div className="flex items-center gap-4 mb-3">
                <input type="range" min="0" max="100" step="5" value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  className="flex-1 accent-lime-400" />
                <span className="text-lime-400 font-mono font-bold text-lg w-14 text-right">{progress}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2.5 mb-4">
                <div className="bg-lime-500 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <button onClick={handleProgressSave} disabled={updatingProgress || progress === job.percentageComplete}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition text-sm disabled:opacity-40">
                <Save size={14} /> {updatingProgress ? 'Saving…' : 'Save Progress'}
              </button>
            </div>

            {/* Description */}
            {job.description && (
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <h2 className="text-white font-semibold mb-3">Description</h2>
                <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">{job.description}</p>
              </div>
            )}

            {/* Admin Notes */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-3">Admin Notes</h2>
              <textarea rows={4} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Internal notes, update log, blockers…"
                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-300 placeholder-slate-600 focus:outline-none focus:border-lime-500 transition resize-none text-sm" />
              <button onClick={handleSaveNotes} disabled={savingNotes}
                className="mt-3 flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition text-sm disabled:opacity-50">
                <Save size={14} /> {savingNotes ? 'Saving…' : 'Save Notes'}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {/* Details */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4">
              <h2 className="text-white font-semibold">Details</h2>
              {[
                { label: 'Assigned To', value: job.assignedTo || 'Unassigned' },
                { label: 'Start Date', value: job.startDate ? new Date(job.startDate).toLocaleDateString('en-ZA') : '—' },
                { label: 'Target Completion', value: job.targetCompletionDate ? new Date(job.targetCompletionDate).toLocaleDateString('en-ZA') : '—' },
                { label: 'Quote', value: job.quoteNumber },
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
                  const c = STATUS_CONFIG[s];
                  const isActive = job.status === s;
                  return (
                    <button key={s} onClick={() => handleStatusChange(s)} disabled={isActive || updatingStatus}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition flex items-center gap-2 ${
                        isActive ? `${c.bg} ${c.color} font-semibold cursor-default` : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-40'
                      }`}>
                      {isActive && <CheckCircle size={14} />}
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-3">Linked</h2>
              <button onClick={() => navigate(`/admin/quotes/${job.quoteId}`)}
                className="w-full text-left px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300 text-sm transition">
                View Quote ({job.quoteNumber})
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
