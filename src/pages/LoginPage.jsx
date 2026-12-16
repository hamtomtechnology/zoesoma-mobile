import { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import BrandMark from '../components/BrandMark';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const { login, loading, error } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const selectedPortalRole = location.state?.role || null;
  const selectedRole = location.state?.roleLabel || 'Zoe Soma workspace';
  // Do not allow a direct refresh/bookmark of /login to bypass role selection.
  // The selected portal role is required for the backend role check below.
  if (!selectedPortalRole) return <Navigate to="/role-select" replace />;
  const submit = async (event) => { event.preventDefault(); try { await login(email.trim(), password, selectedPortalRole); navigate('/'); } catch { /* error is rendered by the store */ } };
  return <main className="auth-page"><section className="auth-card">
    <button type="button" className="auth-back" onClick={() => navigate('/role-select')} aria-label="Back to role selection" title="Back to role selection"><ArrowLeft size={20} /></button><BrandMark /><p className="eyebrow">{selectedRole.toUpperCase()}</p><h1 className="auth-title">Welcome back</h1><p className="auth-intro">Sign in to your secure Zoesoma workspace.</p>
    <form onSubmit={submit} className="auth-form">
      <label>Email address<div className="input-wrap"><Mail size={18} /><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></div></label>
      <label>Password<div className="input-wrap"><LockKeyhole size={18} /><input type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required /><button type="button" className="field-action" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <button className="primary-button" disabled={loading}>{loading ? 'Signing in…' : <>Sign in <ArrowRight size={18} /></>}</button>
    </form>
    <p className="auth-note">Use the same authorized credentials as your existing Zoesoma portal.</p>
    {selectedPortalRole === 'teacher'
      ? <button type="button" className="auth-secondary-link" onClick={() => navigate('/register-teacher')}>New teacher? Create an account</button>
      : <button type="button" className="auth-secondary-link" onClick={() => navigate('/activate')}>New account? Activate with SMS OTP</button>}
  </section></main>;
}
