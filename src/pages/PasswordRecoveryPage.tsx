import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';

const SUPPORT_EMAIL = 'hello@mrhdigital.co.za';

const cardStyle: React.CSSProperties = {
  position: 'relative',
  zIndex: 1,
  width: '100%',
  maxWidth: 420,
  margin: '0 16px',
  padding: '36px 40px',
  boxSizing: 'border-box',
  background: 'rgba(22,24,29,0.96)',
  border: '1px solid #2E333D',
  borderRadius: 16,
  boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '12px 14px',
  color: '#E8EDF5',
  background: '#0F1013',
  border: '1px solid #2E333D',
  borderRadius: 8,
  fontSize: 14,
  outline: 'none',
};

function RecoveryFrame({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100, display: 'flex',
      alignItems: 'center', justifyContent: 'center', background: '#0F1013',
      overflowY: 'auto', padding: '24px 0', boxSizing: 'border-box',
    }}>
      <div style={cardStyle}>{children}</div>
    </div>
  );
}

function BackToSignIn() {
  return (
    <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13 }}>
      <Link to="/login" style={{ color: '#AADB1E', textDecoration: 'none' }}>← Back to sign in</Link>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.requestPasswordReset(email.trim());
      setSubmitted(true);
    } catch {
      setError('We could not process that request right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <RecoveryFrame>
      <h1 style={{ margin: '0 0 10px', color: '#E8EDF5', fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 800 }}>
        Reset your password
      </h1>
      {submitted ? (
        <p role="status" style={{ color: '#B8C4D4', fontSize: 14, lineHeight: 1.6 }}>
          If an account matches that email address, password-reset instructions will be sent shortly.
        </p>
      ) : (
        <>
          <p style={{ color: '#8A95A8', fontSize: 14, lineHeight: 1.6 }}>
            Enter the email address you use to sign in. If it matches an account, we’ll send a one-time reset link.
          </p>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14, marginTop: 22 }}>
            <label htmlFor="recovery-email" style={{ color: '#8A95A8', fontSize: 12 }}>Email address</label>
            <input
              id="recovery-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              style={inputStyle}
            />
            {error && <p role="alert" style={{ margin: 0, color: '#EF4444', fontSize: 13 }}>{error}</p>}
            <button type="submit" disabled={loading} style={{
              marginTop: 4, padding: '12px 16px', border: 0, borderRadius: 8,
              background: '#AADB1E', color: '#0F1013', fontWeight: 700,
              cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
            }}>
              {loading ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        </>
      )}
      <p style={{ margin: '22px 0 0', color: '#8A95A8', fontSize: 13, lineHeight: 1.6 }}>
        Your email address is your username. Forgotten which email you registered with?{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#AADB1E' }}>Contact support</a>.
      </p>
      <BackToSignIn />
    </RecoveryFrame>
  );
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword({ token, newPassword: password });
      logout();
      navigate('/login', { replace: true });
    } catch {
      setError('This reset link is invalid or expired. Request a new one and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <RecoveryFrame>
      <h1 style={{ margin: '0 0 10px', color: '#E8EDF5', fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 800 }}>
        Choose a new password
      </h1>
      {!token ? (
        <>
          <p role="alert" style={{ color: '#EF4444', fontSize: 14 }}>This reset link is missing its token.</p>
          <Link to="/forgot-password" style={{ color: '#AADB1E', fontSize: 13 }}>Request a new link</Link>
        </>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14, marginTop: 20 }}>
          <label htmlFor="new-password" style={{ color: '#8A95A8', fontSize: 12 }}>New password (8–128 characters)</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            style={inputStyle}
          />
          <label htmlFor="confirm-password" style={{ color: '#8A95A8', fontSize: 12 }}>Confirm new password</label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            style={inputStyle}
          />
          {error && <p role="alert" style={{ margin: 0, color: '#EF4444', fontSize: 13 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{
            marginTop: 4, padding: '12px 16px', border: 0, borderRadius: 8,
            background: '#AADB1E', color: '#0F1013', fontWeight: 700,
            cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Updating…' : 'Set new password'}
          </button>
        </form>
      )}
      <BackToSignIn />
    </RecoveryFrame>
  );
}
