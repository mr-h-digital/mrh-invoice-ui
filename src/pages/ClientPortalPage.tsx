import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { serviceRequestService } from '../services/serviceRequestService';
import type { ServiceRequest, RequestStatus } from '../types/request';
import { toast } from 'sonner';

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
