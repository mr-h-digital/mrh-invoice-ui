import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, Clock, CheckCircle, AlertCircle, Search, Filter } from 'lucide-react';
import { serviceRequestService } from '../services/serviceRequestService';
import type { ServiceRequest, RequestStatus } from '../types/request';
import { useNavigate } from 'react-router-dom';

const statusColors: Record<RequestStatus, { bg: string; text: string; icon: React.ReactNode }> = {
  SUBMITTED: { bg: 'bg-blue-900/30', text: 'text-blue-300', icon: <Clock className="w-4 h-4" /> },
  UNDER_REVIEW: { bg: 'bg-purple-900/30', text: 'text-purple-300', icon: <Eye className="w-4 h-4" /> },
  QUOTED: { bg: 'bg-amber-900/30', text: 'text-amber-300', icon: <AlertCircle className="w-4 h-4" /> },
  APPROVED: { bg: 'bg-lime-900/30', text: 'text-lime-300', icon: <CheckCircle className="w-4 h-4" /> },
  REJECTED: { bg: 'bg-red-900/30', text: 'text-red-300', icon: <AlertCircle className="w-4 h-4" /> },
  COMPLETED: { bg: 'bg-cyan-900/30', text: 'text-cyan-300', icon: <CheckCircle className="w-4 h-4" /> },
  CANCELLED: { bg: 'bg-slate-900/30', text: 'text-slate-300', icon: <AlertCircle className="w-4 h-4" /> },
};

export function AdminRequestsPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'ALL'>('ALL');

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const response = statusFilter === 'ALL'
        ? await serviceRequestService.getAll(0, 50)
        : await serviceRequestService.getByStatus(statusFilter as RequestStatus, 0, 50);
      const data = response.data;
      setRequests(Array.isArray(data) ? data : (data?.content ?? []));
    } catch (err) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = searchTerm
    ? requests.filter(
        (r) =>
          r.requestNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          r.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : requests;

  const statuses: (RequestStatus | 'ALL')[] = ['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'QUOTED', 'APPROVED', 'REJECTED', 'COMPLETED'];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <h1 className="text-3xl font-bold text-white mb-1">Service Requests</h1>
        <p className="text-slate-400">Manage client requests and create quotes</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto">
          {/* Search and Filters */}
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Search by request #, client, or title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-lime-500 transition"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {statuses.map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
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

          {/* Requests List */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-slate-400">Loading requests...</div>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-slate-400">No requests found</div>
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
                    onClick={() => navigate(`/admin/requests/${request.id}`)}
                    className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-lime-500/50 cursor-pointer transition group"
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
                              Has Quote
                            </span>
                          )}
                        </div>
                        <h3 className="text-white font-semibold mb-1 group-hover:text-lime-300 transition">
                          {request.title}
                        </h3>
                        <p className="text-slate-400 text-sm line-clamp-2">{request.description}</p>
                        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                          <span>Client: {request.clientName}</span>
                          <span>Type: {request.serviceType.replace(/_/g, ' ')}</span>
                          {request.estimatedBudget && (
                            <span>Budget: R{request.estimatedBudget.toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-lime-400 transition flex-shrink-0" />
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
