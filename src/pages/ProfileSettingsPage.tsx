import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Save, Lock, User as UserIcon, Sun, Moon, Monitor } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { profileService } from '../services/profileService';
import type { UserProfile } from '../services/profileService';
import type { ThemePreference } from '../providers/appearanceContext';
import { useAppearance } from '../hooks/useAppearance';
import { toast } from 'sonner';

export function ProfileSettingsPage() {
  const user = useAuthStore((s) => s.user);
  const updateUserEmail = useAuthStore((s) => s.updateUserEmail);
  const logout = useAuthStore((s) => s.logout);
  const { preference, resolvedTheme, setPreference } = useAppearance();
  const navigate = useNavigate();
  const isClient = user?.role === 'CLIENT';

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [form, setForm] = useState({ email: '', companyName: '', contactName: '', phone: '', address: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPw: '' });

  useEffect(() => {
    profileService.getMyProfile()
      .then((p) => {
        setProfile(p);
        setForm({
          email: p.email ?? '',
          companyName: p.companyName ?? '',
          contactName: p.contactName ?? '',
          phone: p.phone ?? '',
          address: p.address ?? '',
        });
      })
      .catch(() => toast.error('Could not load profile'))
      .finally(() => setLoadingProfile(false));
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await profileService.updateMyProfile({
        email: form.email.trim().toLowerCase(),
        companyName: form.companyName,
        contactName: form.contactName,
        phone: form.phone,
        address: form.address,
      });
      setProfile(updated);
      updateUserEmail(updated.email);
      toast.success('Profile updated');
    } catch {
      toast.error('Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pwForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    if (pwForm.newPassword !== pwForm.confirmPw) { toast.error('Passwords do not match'); return; }
    setSavingPassword(true);
    try {
      await profileService.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password updated — please sign in again');
      logout();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not change password');
    } finally {
      setSavingPassword(false);
    }
  }

  const inputClass = "w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-lime-500 transition";
  const fieldSet = (label: string, key: keyof typeof form, type = 'text') => (
    <div key={key}>
      <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</label>
      <input type={type} value={form[key]} onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
        className={inputClass} />
    </div>
  );

  const appearanceOptions = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ] satisfies { value: ThemePreference; label: string; icon: typeof Sun }[];

  function handleAppearanceChange(next: ThemePreference) {
    if (!setPreference(next)) {
      toast.warning('Appearance changed for this session, but could not be saved in this browser.');
    }
  }

  if (loadingProfile) {
    return <div className="flex-1 flex items-center justify-center"><p className="text-slate-400 animate-pulse">Loading profile…</p></div>;
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="border-b border-slate-700 p-6" style={{ position: "relative", zIndex: 1 }}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white mb-1">Profile &amp; Settings</h1>
            <p className="text-slate-400 text-sm">Manage your account details and security</p>
          </div>
          {isClient && (
            <button onClick={() => navigate('/client-portal')} className="text-sm text-slate-400 hover:text-white transition">
              ← Back to portal
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">

          <section className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4" aria-labelledby="appearance-heading">
            <div>
              <h2 id="appearance-heading" className="text-white font-semibold">Appearance</h2>
              <p className="text-slate-400 text-sm mt-1">Choose a theme for your portal. System follows your device setting.</p>
            </div>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="Theme preference">
              {appearanceOptions.map(({ value, label, icon: Icon }) => {
                const selected = preference === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleAppearanceChange(value)}
                    className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 ${
                      selected
                        ? 'border-lime-500 bg-lime/10 text-brand-white'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="text-slate-500 text-xs" role="status" aria-live="polite">
              {preference === 'system'
                ? `Following your device setting (${resolvedTheme} mode).`
                : `Using ${resolvedTheme} mode. Preference is saved in this browser.`}
            </p>
          </section>

          {/* Current Info snapshot for clients */}
          {isClient && profile && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><UserIcon size={16} className="text-lime-400" /> Current Profile</h2>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Email', profile.email],
                  ['Contact Name', profile.contactName || '—'],
                  ['Company', profile.companyName || '—'],
                  ['Phone', profile.phone || '—'],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">{label}</p>
                    <p className="text-slate-300">{val}</p>
                  </div>
                ))}
                {profile.address && (
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">Address</p>
                    <p className="text-slate-300">{profile.address}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Edit Profile Form */}
          <form onSubmit={handleSaveProfile} className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
            <h2 className="text-white font-semibold">Account Details</h2>
            {fieldSet('Email Address', 'email', 'email')}
            {isClient && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  {fieldSet('Contact Name', 'contactName')}
                  {fieldSet('Company Name', 'companyName')}
                </div>
                {fieldSet('Phone Number', 'phone', 'tel')}
                {fieldSet('Address', 'address')}
              </>
            )}
            <div className="flex justify-end pt-2">
              <button type="submit" disabled={savingProfile}
                className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-6 py-2.5 rounded-lg hover:bg-lime-400 transition disabled:opacity-50">
                <Save size={14} /> {savingProfile ? 'Saving…' : 'Save Profile'}
              </button>
            </div>
          </form>

          {/* Change Password */}
          <form onSubmit={handleChangePassword} className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
            <h2 className="text-white font-semibold flex items-center gap-2"><Lock size={16} className="text-lime-400" /> Change Password</h2>
            {[
              { label: 'Current Password', key: 'currentPassword' as const, show: showCurrent, toggle: () => setShowCurrent(v => !v) },
              { label: 'New Password',     key: 'newPassword'     as const, show: showNew,     toggle: () => setShowNew(v => !v) },
              { label: 'Confirm New Password', key: 'confirmPw'   as const, show: showNew,     toggle: () => {} },
            ].map(({ label, key, show, toggle }) => (
              <div key={key}>
                <label className="block text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</label>
                <div className="relative">
                  <input type={show ? 'text' : 'password'} value={pwForm[key]}
                    onChange={(e) => setPwForm(p => ({ ...p, [key]: e.target.value }))}
                    className={inputClass + ' pr-10'} required />
                  <button type="button" onClick={toggle}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {show ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            ))}
            <div className="flex justify-end pt-2">
              <button type="submit" disabled={savingPassword}
                className="flex items-center gap-2 bg-lime text-brand-dark font-semibold px-6 py-2.5 rounded-lg hover:bg-lime-400 transition disabled:opacity-50">
                <Lock size={14} /> {savingPassword ? 'Updating…' : 'Change Password'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
