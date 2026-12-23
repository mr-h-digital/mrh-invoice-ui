import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, TrendingUp, CheckCircle, Plus } from 'lucide-react';
import { quoteService } from '../services/quoteService';
import type { Quote, QuoteStatus } from '../types/quote';
import { useNavigate } from 'react-router-dom';
import { PaginationControls } from '../components/shared/PaginationControls';

const PAGE_SIZE = 20;
const statusColors: Record<QuoteStatus, { bg: string; text: string }> = {
  DRAFT: { bg: 'bg-slate-900/30', text: 'text-slate-300' },
  SENT: { bg: 'bg-blue-900/30', text: 'text-blue-300' },
  ACCEPTED: { bg: 'bg-lime-900/30', text: 'text-lime-300' },
  REJECTED: { bg: 'bg-red-900/30', text: 'text-red-300' },
  EXPIRED: { bg: 'bg-amber-900/30', text: 'text-amber-300' },
};

export function AdminQuotesPage() {
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | 'ALL'>('ALL');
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
    quoteService.search(debouncedSearch, status, currentPage, PAGE_SIZE)
      .then(({ data }) => {
        if (active) {
          setQuotes(data.content ?? []);
          setTotalElements(data.totalElements ?? 0);
          setTotalPages(data.totalPages ?? 0);
        }
      })
      .catch(() => {
        if (active) {
          setQuotes([]);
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
      ? quoteService.getAll(currentPage, PAGE_SIZE)
      : quoteService.getByStatus(statusFilter, currentPage, PAGE_SIZE);
    load
      .then(({ data }) => {
        if (active) {
          setQuotes(data.content ?? []);
          setTotalElements(data.totalElements ?? 0);
          setTotalPages(data.totalPages ?? 0);
        }
      })
      .catch(() => {
        if (active) {
          setQuotes([]);
          setError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [statusFilter, currentPage, debouncedSearch, retryKey]);

  const filteredQuotes = quotes;
  const resultCount = totalElements;
  const resultPages = totalPages;
  const visibleQuotes = quotes;
  const changePage = (page: number) => {
    setLoading(true);
    setError(false);
    setCurrentPage(page);
  };

  const statuses: (QuoteStatus | 'ALL')[] = ['ALL', 'DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'];

  const stats = {
    total: resultCount,
    pending: visibleQuotes.filter(q => q.status === 'DRAFT' || q.status === 'SENT').length,
    accepted: visibleQuotes.filter(q => q.status === 'ACCEPTED').length,
    totalValue: visibleQuotes.reduce((sum, q) => sum + q.total, 0),
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Quotes</h1>
            <p className="text-slate-400">Create and manage quotes for service requests</p>
          </div>
          <button
            onClick={() => navigate('/admin/quotes/new')}
            className="bg-lime-500 hover:bg-lime-600 text-slate-950 font-semibold px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            New Quote
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Quotes', value: stats.total, icon: FileText },
              { label: 'Pending on this page', value: stats.pending, icon: TrendingUp },
              { label: 'Accepted on this page', value: stats.accepted, icon: CheckCircle },
              { label: 'Value on this page', value: `R${stats.totalValue.toLocaleString('en-ZA', { maximumFractionDigits: 0 })}`, icon: TrendingUp },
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
            <label className="sr-only" htmlFor="quote-search">Search quotes</label>
            <input
              id="quote-search"
              type="text"
              placeholder="Search by quote number or request..."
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
                  {status === 'ALL' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>

          {/* Quotes List */}
          {loading ? (
            <div className="flex items-center justify-center py-12" role="status" aria-live="polite">
              <div className="text-slate-400">Loading quotes...</div>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-800 bg-red-950/30 p-6 text-center" role="alert">
              <p className="text-red-200">Quotes could not be loaded.</p>
              <button type="button" onClick={() => { setLoading(true); setError(false); setRetryKey((value) => value + 1); }} className="mt-3 rounded-lg border border-red-700 px-4 py-2 text-sm text-red-100 hover:bg-red-900/40">
                Retry
              </button>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-300">{debouncedSearch || statusFilter !== 'ALL' ? 'No matching quotes' : 'No quotes yet'}</p>
                <p className="mt-1 text-sm text-slate-400">{debouncedSearch || statusFilter !== 'ALL' ? 'Try a different search or status filter.' : 'Create a quote from a service request to get started.'}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredQuotes.map((quote, index) => {
                const statusInfo = statusColors[quote.status];
                return (
                  <motion.button
                    type="button"
                    key={quote.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => navigate(`/admin/quotes/${quote.id}`)}
                    aria-label={`Open quote ${quote.quoteNumber}: ${quote.requestTitle}, ${quote.status}`}
                    className="w-full text-left bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-lime-500/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 transition group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lime-400 font-mono text-sm font-semibold">
                            {quote.quoteNumber}
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${statusInfo.bg} ${statusInfo.text}`}>
                            {quote.status}
                          </span>
                        </div>
                        <h3 className="text-white font-semibold mb-1 group-hover:text-lime-300 transition">
                          {quote.requestTitle}
                        </h3>
                        <div className="flex items-center gap-4 mt-3 text-sm">
                          <span className="text-slate-400">Total: <span className="text-white font-semibold">R{quote.total.toLocaleString()}</span></span>
                          <span className="text-slate-400">Valid till: <span className="text-white font-semibold">{new Date(quote.expiryDate).toLocaleDateString()}</span></span>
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
