import React, { useState } from 'react';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // App.jsx will automatically handle the redirect overlay when auth unmounts
    } catch (err) {
      setError('Invalid credentials or account not found.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError('Google Sign-In failed or was cancelled.');
    }
  };

  return (
    <div className="container animate-fade-in flex items-center justify-center" style={{ minHeight: '100vh', width: '100vw', margin: 0, padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', textAlign: 'center' }}>
        <div className="flex items-center justify-center gap-2" style={{ marginBottom: '1rem' }}>
          <BrainCircuit size={46} color="var(--color-brand-500)" />
        </div>
        <h1 style={{ marginBottom: '0.5rem' }}>NexGen ATS</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Sign in to manage your dashboard</p>

        {error && (
          <div className="flex items-center gap-2" style={{ padding: '0.75rem', background: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'left' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex-col" style={{ textAlign: 'left' }}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input required type="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Password</label>
            <input required type="password" className="form-input" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', marginBottom: '1rem', padding: '0.8rem' }}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div style={{ position: 'relative', margin: '1.5rem 0' }}>
           <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)' }} />
           <span style={{ position: 'absolute', top: '-0.7rem', left: '50%', transform: 'translateX(-50%)', background: 'var(--bg-base)', padding: '0 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>OR</span>
        </div>

        <button onClick={handleGoogleLogin} className="btn btn-secondary w-full" style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '18px' }} />
          Sign In with Google
        </button>
      </div>
    </div>
  );
}
