import { useState } from 'react';
import { Eye, EyeOff, Save, Lock } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';
import { toast } from 'sonner';

export function ProfileSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPw.length < 8) { toast.error('New password must be at least 8 characters'); return; }
    if (newPw !== confirmPw) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await api.post('/auth/change-password', { currentPassword: currentPw, newPassword: newPw });
      toast.success('Password updated successfully');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update password');
    } finally {
      setSaving(false);
    }
  }

  const inputClass = "w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-lime-500 transition pr-10";

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="bg-slate-800/50 border-b border-slate-700 p-6">
        <h1 className="text-3xl font-bold text-white mb-1">Profile & Settings</h1>
        <p className="text-slate-400">Manage your account credentials</p>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">

          {/* Account Info */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-white font-semibold mb-4">Account Information</h2>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Email</p>
                <p className="text-slate-300 text-sm bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5">{user?.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Role</p>
                <p className="text-slate-300 text-sm bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 capitalize">{user?.role?.toLowerCase()}</p>
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-white font-semibold mb-1 flex items-center gap-2">
              <Lock size={16} className="text-lime-400" /> Change Password
            </h2>
            <p className="text-slate-500 text-xs mb-5">Minimum 8 characters required.</p>

            <form onSubmit={handleChangePassword} className="space-y-4">
              {[
                { label: 'Current Password', value: currentPw, set: setCurrentPw, show: showCurrent, toggle: () => setShowCurrent((v) => !v) },
                { label: 'New Password',     value: newPw,     set: setNewPw,     show: showNew,     toggle: () => setShowNew((v) => !v) },
                { label: 'Confirm New Password', value: confirmPw, set: setConfirmPw, show: showNew, toggle: () => {} },
              ].map(({ label, value, set, show, toggle }) => (
                <div key={label}>
                  <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</label>
                  <div className="relative">
                    <input type={show ? 'text' : 'password'} value={value} onChange={(e) => set(e.target.value)}
                      className={inputClass} required />
                    <button type="button" onClick={toggle}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                      {show ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              ))}

              <button type="submit" disabled={saving}
                className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-6 py-2.5 rounded-lg hover:bg-lime-400 transition disabled:opacity-50 mt-2">
                <Save size={14} /> {saving ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
