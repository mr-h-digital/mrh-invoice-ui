import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Building2, Phone, MapPin, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';
import { toast } from 'sonner';
import logoGreen from '../assets/mrhdigital-logo-green.png';
import splashBg from '../assets/splash-bg.jpg';

export function SignUpPage() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  
  const [step, setStep] = useState<'client' | 'account'>('client');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Client info
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Account info
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!companyName || !contactName || !email) {
      setError('Please fill in all required fields');
      return;
    }

    setStep('account');
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!password || !confirmPassword) {
      setError('Please enter a password');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    try {
      const response = await authService.register({
        companyName,
        contactName,
        email,
        phone,
        address,
        password,
      });

      setUser({
        email: response.email,
        role: response.role,
        clientId: response.clientId,
        token: response.token,
      });

      toast.success('Welcome! Account created successfully.');
      navigate('/client-portal');
    } catch (err: unknown) {
      const data = isAxiosError<{ message?: string } | string>(err) ? err.response?.data : undefined;
      const msg = typeof data === 'string'
        ? data
        : data && 'message' in data && typeof data.message === 'string'
          ? data.message
          : 'Failed to create account';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const S = {
    label: { fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, color: '#8A9BB0', marginBottom: 6, display: 'block', letterSpacing: 0.3 } as React.CSSProperties,
    input: { width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid #2E333D', borderRadius: 8, padding: '10px 12px 10px 38px', color: '#E8EDF5', fontFamily: "'DM Sans', sans-serif", fontSize: 14, boxSizing: 'border-box' } as React.CSSProperties,
    iconWrap: { position: 'relative' } as React.CSSProperties,
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0F1013', overflow: 'auto' }}>

      {/* Background photo */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: `url(${splashBg})`, backgroundSize: 'cover', backgroundPosition: 'center 40%', opacity: 0.45, mixBlendMode: 'luminosity', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(135deg, rgba(15,16,19,0.90) 0%, rgba(15,16,19,0.75) 50%, rgba(15,16,19,0.92) 100%)', pointerEvents: 'none' }} />

      {/* Corner accents */}
      {([
        [{ top: 28, left: 28 }, true, 0.10], [{ top: 28, left: 28 }, false, 0.10],
        [{ top: 28, right: 28 }, true, 0.15], [{ top: 28, right: 28 }, false, 0.15],
        [{ bottom: 28, left: 28 }, true, 0.20], [{ bottom: 28, left: 28 }, false, 0.20],
        [{ bottom: 28, right: 28 }, true, 0.25], [{ bottom: 28, right: 28 }, false, 0.25],
      ] as [React.CSSProperties, boolean, number][]).map(([pos, isH, delay], i) => {
        const horizontalOrigin = 'left' in pos ? 'left' : 'right';
        const verticalOrigin = 'top' in pos ? 'top' : 'bottom';
        return (
        <motion.div key={i}
          initial={{ opacity: 0, [isH ? 'scaleX' : 'scaleY']: 0 }}
          animate={{ opacity: 1, [isH ? 'scaleX' : 'scaleY']: 1 }}
          transition={{ delay, duration: 0.45 }}
          style={{
            position: 'fixed', ...pos,
            width: isH ? 40 : 2, height: isH ? 2 : 40,
            background: '#AADB1E', borderRadius: 2,
            transformOrigin: isH ? horizontalOrigin : verticalOrigin,
          }}
        />
        );
      })}

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.15, duration: 0.5, ease: [0.34, 1.1, 0.64, 1] }}
        style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 460, margin: '40px 16px' }}
      >
        <div style={{ background: 'rgba(22,24,29,0.92)', border: '1px solid #2E333D', borderRadius: 16, padding: '36px 36px 32px', backdropFilter: 'blur(20px)', boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(170,219,30,0.06)' }}>

          {/* Header */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
            <motion.img src={logoGreen} alt="Mr. H Digital"
              initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25, duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              style={{ width: 56, height: 56, objectFit: 'contain', marginBottom: 16 }}
            />
            <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 22, color: '#E8EDF5', margin: '0 0 4px', letterSpacing: -0.5 }}>Create Account</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ height: 1, width: 20, background: '#2E333D' }} />
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: '#5A6478' }}>
                {step === 'client' ? 'Step 1 of 2 — Company Info' : 'Step 2 of 2 — Set Password'}
              </span>
              <div style={{ height: 1, width: 20, background: '#2E333D' }} />
            </div>
          </div>

          {/* Step indicator */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
            {[1, 2].map((n) => (
              <div key={n} style={{ flex: 1, height: 3, borderRadius: 2, background: (n === 1 || step === 'account') ? '#AADB1E' : '#2E333D', transition: 'background 0.3s' }} />
            ))}
          </div>

          {/* Error */}
          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ marginBottom: 20, padding: '12px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10 }}
            >
              <AlertCircle size={16} color="#F87171" />
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: '#F87171' }}>{error}</span>
            </motion.div>
          )}

          <motion.form onSubmit={step === 'client' ? handleClientSubmit : handleSignUp}>
            {step === 'client' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Company Name *', value: companyName, onChange: setCompanyName, icon: Building2, placeholder: 'Your company name', type: 'text', required: true },
                  { label: 'Contact Name *', value: contactName, onChange: setContactName, icon: User, placeholder: 'Your full name', type: 'text', required: true },
                  { label: 'Email Address *', value: email, onChange: setEmail, icon: Mail, placeholder: 'your@company.com', type: 'email', required: true },
                  { label: 'Phone Number', value: phone, onChange: setPhone, icon: Phone, placeholder: '+27 (0) 123 456 7890', type: 'tel', required: false },
                ].map(({ label, value, onChange, icon: Icon, placeholder, type, required }) => {
                  const id = `signup-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                  return (
                  <div key={label}>
                    <label htmlFor={id} style={S.label}>{label}</label>
                    <div style={S.iconWrap}>
                      <Icon size={15} color="#5A6478" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required}
                        style={S.input}
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(170,219,30,0.5)'; }}
                        onBlur={(e) => { e.target.style.borderColor = '#2E333D'; }}
                      />
                    </div>
                  </div>
                  );
                })}
                <div>
                  <label htmlFor="signup-address" style={S.label}>Address</label>
                  <div style={S.iconWrap}>
                    <MapPin size={15} color="#5A6478" style={{ position: 'absolute', left: 12, top: 12, pointerEvents: 'none' }} />
                    <textarea id="signup-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Company address" rows={2}
                      style={{ ...S.input, resize: 'none', padding: '10px 12px 10px 38px' }}
                      onFocus={(e) => { e.target.style.borderColor = 'rgba(170,219,30,0.5)'; }}
                      onBlur={(e) => { e.target.style.borderColor = '#2E333D'; }}
                    />
                  </div>
                </div>
                <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  style={{ marginTop: 8, width: '100%', background: '#AADB1E', border: 'none', borderRadius: 9, padding: '12px', fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: '#0F1013', cursor: 'pointer' }}
                >
                  Continue →
                </motion.button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Password *', value: password, onChange: setPassword, placeholder: 'Min. 8 characters' },
                  { label: 'Confirm Password *', value: confirmPassword, onChange: setConfirmPassword, placeholder: 'Repeat your password' },
                ].map(({ label, value, onChange, placeholder }) => {
                  const id = `signup-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                  return (
                  <div key={label}>
                    <label htmlFor={id} style={S.label}>{label}</label>
                    <div style={S.iconWrap}>
                      <Lock size={15} color="#5A6478" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input id={id} type="password" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required
                        style={S.input}
                        onFocus={(e) => { e.target.style.borderColor = 'rgba(170,219,30,0.5)'; }}
                        onBlur={(e) => { e.target.style.borderColor = '#2E333D'; }}
                      />
                    </div>
                  </div>
                  );
                })}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                  <motion.button type="submit" disabled={loading} whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: loading ? 1 : 0.98 }}
                    style={{ width: '100%', background: '#AADB1E', border: 'none', borderRadius: 9, padding: '12px', fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: '#0F1013', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
                  >
                    {loading ? 'Creating account…' : 'Create Account'}
                  </motion.button>
                  <motion.button type="button" onClick={() => setStep('client')} whileHover={{ scale: 1.01 }}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid #2E333D', borderRadius: 9, padding: '11px', fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 14, color: '#8A9BB0', cursor: 'pointer' }}
                  >
                    ← Back
                  </motion.button>
                </div>
              </div>
            )}
          </motion.form>

          <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid #1E2128', textAlign: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: '#5A6478' }}>
            Already have an account?{' '}
            <button type="button" onClick={() => navigate('/login')} style={{ color: '#AADB1E', textDecoration: 'none', fontWeight: 600, cursor: 'pointer', padding: 0, border: 0, background: 'none', font: 'inherit' }}>Sign in</button>
            <span style={{ margin: '0 8px', opacity: 0.3 }}>·</span>
            <button type="button" onClick={() => navigate('/')} style={{ color: '#94A3B8', cursor: 'pointer', padding: 0, border: 0, background: 'none', font: 'inherit' }}>← Back</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
