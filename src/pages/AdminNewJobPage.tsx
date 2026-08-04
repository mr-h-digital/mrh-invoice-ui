import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { jobService } from '../services/jobService';
import { quoteService } from '../services/quoteService';
import type { Quote } from '../types/quote';
import { toast } from 'sonner';

function today() { return new Date().toISOString().slice(0, 10); }
function plusDays(days: number) {
  const d = new Date(); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function AdminNewJobPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const quoteId = searchParams.get('quoteId') ?? '';

  const [quote, setQuote] = useState<Quote | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(today());
  const [targetDate, setTargetDate] = useState(plusDays(30));
  const [assignedTo, setAssignedTo] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    if (quoteId) {
      quoteService.getById(quoteId)
        .then((r) => {
          setQuote(r.data);
          setTitle(r.data.requestTitle);
        })
        .catch(() => toast.error('Failed to load quote'));
    }
  }, [quoteId]);

  async function handleSave() {
    if (!quoteId) { toast.error('No quote linked'); return; }
    if (!title.trim()) { toast.error('Job title is required'); return; }
    setSaving(true);
    try {
      const res = await jobService.create({
        quoteId,
        title,
        description,
        startDate,
        targetCompletionDate: targetDate,
        assignedTo,
        adminNotes,
      });
      toast.success('Job created');
      navigate(`/admin/jobs/${res.data.id}`);
    } catch {
      toast.error('Failed to create job');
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
        <h1 className="text-2xl font-bold text-white">Create Job</h1>
        {quote && <p className="text-slate-400 text-sm mt-1">From quote: <span className="text-lime-400 font-mono">{quote.quoteNumber}</span> — {quote.requestTitle}</p>}
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-5">
          <div>
            <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Job Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Website build for Acme Corp"
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition" />
          </div>

          <div>
            <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Description</label>
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of the work to be done…"
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition resize-none" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition" />
            </div>
            <div>
              <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Target Completion</label>
              <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Assigned To</label>
            <input value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="Team member or department"
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition" />
          </div>

          <div>
            <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Admin Notes (internal)</label>
            <textarea rows={2} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Internal notes not shown to client…"
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500 transition resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} disabled={saving}
              className="flex-1 bg-lime text-brand-dark font-semibold py-3 rounded-lg hover:bg-lime-400 transition disabled:opacity-50">
              {saving ? 'Creating…' : 'Create Job'}
            </button>
            <button onClick={() => navigate(-1)}
              className="px-6 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
