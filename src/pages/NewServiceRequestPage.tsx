import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, AlertCircle, CheckCircle, DollarSign, FileText, Type } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { serviceRequestService } from '../services/serviceRequestService';
import type { ServiceType } from '../types/request';
import { toast } from 'sonner';

export function NewServiceRequestPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [serviceType, setServiceType] = useState<ServiceType>('WEB_BUILDING');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');

  const serviceTypes: { value: ServiceType; label: string; description: string }[] = [
    {
      value: 'WEB_BUILDING',
      label: 'Web Development',
      description: 'Full website or web application development',
    },
    {
      value: 'APP_BUILDING',
      label: 'Mobile App Development',
      description: 'iOS, Android, or cross-platform mobile applications',
    },
    {
      value: 'WEB_DESIGN',
      label: 'Web Design',
      description: 'Website UI/UX design and prototyping',
    },
    {
      value: 'MOBILE_APP',
      label: 'App Design',
      description: 'Mobile app UI/UX design',
    },
    {
      value: 'OTHER',
      label: 'Other Services',
      description: 'Other development or design services',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!title || !description) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      if (!user?.clientId) throw new Error('User not authenticated');

      await serviceRequestService.create(user.clientId, {
        serviceType,
        title,
        description,
        clientNotes,
        estimatedBudget: estimatedBudget ? parseFloat(estimatedBudget) : undefined,
      });

      setSuccess(true);
      toast.success('Request submitted successfully!');

      setTimeout(() => {
        navigate('/client-portal');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit request');
      toast.error('Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="mb-4"
          >
            <CheckCircle className="w-16 h-16 text-lime-400 mx-auto" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-2">Request Submitted!</h2>
          <p className="text-slate-400 mb-6">
            Our team will review your request and get back to you soon.
          </p>
          <button
            onClick={() => navigate('/client-portal')}
            className="bg-lime-500 hover:bg-lime-600 text-slate-950 font-semibold px-6 py-2 rounded-lg transition"
          >
            View My Requests
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => navigate('/client-portal')}
            className="p-2 hover:bg-slate-700 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">New Service Request</h1>
            <p className="text-slate-400 text-sm">Tell us about your project</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-3xl mx-auto p-6">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-red-900/20 border border-red-700/50 rounded-lg flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <span className="text-red-300 text-sm">{error}</span>
            </motion.div>
          )}

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Service Type */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Service Type</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {serviceTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setServiceType(type.value)}
                    className={`p-4 rounded-lg border-2 transition text-left ${
                      serviceType === type.value
                        ? 'border-lime-500 bg-lime-500/10'
                        : 'border-slate-700 bg-slate-700/50 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-semibold text-white">{type.label}</div>
                    <div className="text-sm text-slate-400">{type.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <label className="block text-sm font-semibold text-white mb-3">
                Project Title *
              </label>
              <div className="relative">
                <Type className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-lime-500 transition"
                  placeholder="e.g., E-commerce Website Redesign"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <label className="block text-sm font-semibold text-white mb-3">
                Project Description *
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-lime-500 transition resize-none"
                  placeholder="Describe your project in detail. Include requirements, goals, timeline, and any specific features you need."
                  rows={6}
                  required
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <label className="block text-sm font-semibold text-white mb-3">
                Additional Notes
              </label>
              <textarea
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-lime-500 transition resize-none"
                placeholder="Any additional information, links, references, or attachments we should know about?"
                rows={3}
              />
            </div>

            {/* Budget */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <label className="block text-sm font-semibold text-white mb-3">
                Estimated Budget (ZAR)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input
                  type="number"
                  value={estimatedBudget}
                  onChange={(e) => setEstimatedBudget(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-lime-500 transition"
                  placeholder="e.g., 50000"
                  min="0"
                  step="1000"
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">Optional: Helps us understand your budget range</p>
            </div>

            {/* Submit */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate('/client-portal')}
                className="flex-1 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-lime-500 hover:bg-lime-600 disabled:opacity-50 text-slate-950 font-semibold rounded-lg transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </motion.form>
        </div>
      </div>
    </div>
  );
}
