import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, CheckCircle, Clock, Plus } from 'lucide-react';
import { jobService } from '../services/jobService';
import type { Job, JobStatus } from '../types/job';
import { useNavigate } from 'react-router-dom';
import { PaginationControls } from '../components/shared/PaginationControls';

const PAGE_SIZE = 20;
const statusColors: Record<JobStatus, { bg: string; text: string }> = {
  PENDING: { bg: 'bg-slate-900/30', text: 'text-slate-300' },
  IN_PROGRESS: { bg: 'bg-blue-900/30', text: 'text-blue-300' },
  ON_HOLD: { bg: 'bg-amber-900/30', text: 'text-amber-300' },
  COMPLETED: { bg: 'bg-lime-900/30', text: 'text-lime-300' },
  CANCELLED: { bg: 'bg-red-900/30', text: 'text-red-300' },
};

export function AdminJobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const query = searchTerm.trim();
      if (query !== debouncedSearch) {
        setLoading(true);
        setError(false);
        setDebouncedSearch(query);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchTerm, debouncedSearch]);

  useEffect(() => {
    if (!debouncedSearch) return;
    let active = true;
    const status = statusFilter === 'ALL' ? undefined : statusFilter;
    jobService.search(debouncedSearch, status, currentPage, PAGE_SIZE)
      .then(({ data }) => {
        if (active) {
          setJobs(data.content ?? []);
          setTotalElements(data.totalElements ?? 0);
          setTotalPages(data.totalPages ?? 0);
        }
      })
      .catch(() => {
        if (active) {
          setJobs([]);
          setError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [debouncedSearch, statusFilter, currentPage, retryKey]);

  useEffect(() => {
    if (debouncedSearch) return;
    let active = true;
    const load = statusFilter === 'ALL'
      ? jobService.getAll(currentPage, PAGE_SIZE)
      : jobService.getByStatus(statusFilter, currentPage, PAGE_SIZE);
    load
      .then(({ data }) => {
        if (active) {
          setJobs(data.content ?? []);
          setTotalElements(data.totalElements ?? 0);
          setTotalPages(data.totalPages ?? 0);
        }
      })
      .catch(() => {
        if (active) {
          setJobs([]);
          setError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [statusFilter, currentPage, debouncedSearch, retryKey]);

  const filteredJobs = jobs;
  const resultCount = totalElements;
  const resultPages = totalPages;
  const visibleJobs = jobs;
  const changePage = (page: number) => {
    setLoading(true);
    setError(false);
    setCurrentPage(page);
  };

  const statuses: (JobStatus | 'ALL')[] = ['ALL', 'PENDING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

  const stats = {
    total: resultCount,
    active: visibleJobs.filter(j => j.status === 'IN_PROGRESS').length,
    completed: visibleJobs.filter(j => j.status === 'COMPLETED').length,
    readyForInvoicing: visibleJobs.filter(j => j.readyForInvoicing).length,
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Jobs</h1>
            <p className="text-slate-400">Track and manage active jobs</p>
          </div>
          <button
            onClick={() => navigate('/admin/jobs/new')}
            className="bg-lime-500 hover:bg-lime-600 text-slate-950 font-semibold px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            New Job
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Jobs', value: stats.total, icon: Briefcase },
              { label: 'In Progress on this page', value: stats.active, icon: Clock },
              { label: 'Completed on this page', value: stats.completed, icon: CheckCircle },
              { label: 'Ready to Invoice on this page', value: stats.readyForInvoicing, icon: CheckCircle },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-800 border border-slate-700 rounded-lg p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">{stat.label}</p>
                    <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  </div>
                  <stat.icon className="w-8 h-8 text-lime-400/50" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          <div className="mb-6 space-y-4">
            <label className="sr-only" htmlFor="job-search">Search jobs</label>
            <input
              id="job-search"
              type="text"
              placeholder="Search by job number or title..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(0); setLoading(true); setError(false); }}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-lime-500 transition"
            />
            <div className="flex gap-2 flex-wrap">
              {statuses.map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setStatusFilter(status);
                    setCurrentPage(0);
                    setLoading(true);
                    setError(false);
                  }}
                  aria-pressed={statusFilter === status}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    statusFilter === status
                      ? 'bg-lime-500 text-slate-950'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {status === 'ALL' ? 'All' : status.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Jobs List */}
          {loading ? (
            <div className="flex items-center justify-center py-12" role="status" aria-live="polite">
              <div className="text-slate-400">Loading jobs...</div>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-800 bg-red-950/30 p-6 text-center" role="alert">
              <p className="text-red-200">Jobs could not be loaded.</p>
              <button type="button" onClick={() => { setLoading(true); setError(false); setRetryKey((value) => value + 1); }} className="mt-3 rounded-lg border border-red-700 px-4 py-2 text-sm text-red-100 hover:bg-red-900/40">
                Retry
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Briefcase className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-300">{debouncedSearch || statusFilter !== 'ALL' ? 'No matching jobs' : 'No jobs yet'}</p>
                <p className="mt-1 text-sm text-slate-400">{debouncedSearch || statusFilter !== 'ALL' ? 'Try a different search or status filter.' : 'Create a job from an accepted quote to get started.'}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredJobs.map((job, index) => {
                const statusInfo = statusColors[job.status];
                return (
                  <motion.button
                    type="button"
                    key={job.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => navigate(`/admin/jobs/${job.id}`)}
                    aria-label={`Open job ${job.jobNumber}: ${job.title}, ${job.status.replace(/_/g, ' ')}`}
                    className="w-full text-left bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-lime-500/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 transition group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lime-400 font-mono text-sm font-semibold">
                            {job.jobNumber}
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${statusInfo.bg} ${statusInfo.text}`}>
                            {job.status.replace(/_/g, ' ')}
                          </span>
                          {job.readyForInvoicing && (
                            <span className="px-2 py-1 rounded text-xs font-medium bg-lime-900/30 text-lime-300">
                              Ready to Invoice
                            </span>
                          )}
                        </div>
                        <h3 className="text-white font-semibold mb-1 group-hover:text-lime-300 transition">
                          {job.title}
                        </h3>
                        <p className="text-slate-400 text-sm mb-2">{job.requestTitle}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-slate-400">Progress: <span className="text-white font-semibold">{job.percentageComplete}%</span></span>
                          <div className="flex-1 bg-slate-700 rounded h-1.5">
                            <div
                              className="bg-lime-500 h-1.5 rounded transition-all"
                              style={{ width: `${job.percentageComplete}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-lime-400 transition flex-shrink-0" />
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
          {!loading && !error && resultCount > 0 && (
            <PaginationControls
              currentPage={currentPage}
              totalPages={resultPages}
              totalElements={resultCount}
              pageSize={PAGE_SIZE}
              onPageChange={changePage}
            />
          )}
        </div>
      </div>
    </div>
  );
}
