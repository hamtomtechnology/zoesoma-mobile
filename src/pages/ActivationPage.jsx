import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandMark from '../components/BrandMark';
import { postData } from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function ActivationPage() {
  const navigate = useNavigate();
  const activate = useAuthStore((state) => state.activate);
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [setupToken, setSetupToken] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = window.setInterval(() => setResendIn((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [resendIn]);

  const requestCode = async (event) => {
    event.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      await postData('/activation/resend', { email: email.trim() });
      setMessage('If your approved account has a valid phone number, a new activation code has been sent by SMS.');
      setResendIn(60);
      setStep('otp');
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };

  const resendCode = async () => {
    if (resendIn > 0 || loading) return;
    setLoading(true); setError(''); setMessage('');
    try {
      await postData('/activation/resend', { email: email.trim() });
      setMessage('A new activation code has been sent by SMS.');
      setResendIn(60);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      const result = await postData('/activation/verify', { email: email.trim(), otp });
      setSetupToken(result.setup_token);
      setStep('password');
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    if (password !== passwordConfirmation) { setError('The passwords do not match.'); return; }
    setLoading(true); setError('');
    try { await activate(email.trim(), setupToken, password); navigate('/', { replace: true }); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };

  return <main className="activation-page"><section className="activation-card">
    <button type="button" className="auth-back" onClick={() => navigate('/login')} aria-label="Back to sign in"><ArrowLeft size={20} /></button>
    <BrandMark />
    <p className="eyebrow">SECURE ACCOUNT ACTIVATION</p>
    <h1 className="auth-title">Activate your account</h1>
    <p className="auth-intro">Use the SMS code sent to your approved Zoe Soma account, then create your private portal password.</p>
    <div className="activation-steps" aria-label="Activation progress"><span className={step === 'email' ? 'is-current' : 'is-done'}>1</span><i /><span className={step === 'otp' ? 'is-current' : step === 'password' ? 'is-done' : ''}>2</span><i /><span className={step === 'password' ? 'is-current' : ''}>3</span></div>
    {step === 'email' && <form onSubmit={requestCode} className="auth-form"><label>Email address<div className="input-wrap"><Mail size={18} /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required /></div></label><button className="primary-button" disabled={loading}>{loading ? 'Requesting…' : <>Send activation code <ArrowRight size={18} /></>}</button></form>}
    {step === 'otp' && <form onSubmit={verifyCode} className="auth-form"><label>SMS activation code<div className="input-wrap"><ShieldCheck size={18} /><input inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" required /></div></label><button className="primary-button" disabled={loading || otp.length !== 6}>{loading ? 'Checking…' : <>Verify code <ArrowRight size={18} /></>}</button><button type="button" className="activation-resend" onClick={resendCode} disabled={loading || resendIn > 0}><RefreshCw size={16} /> {resendIn > 0 ? `Resend available in ${resendIn}s` : 'Resend activation code'}</button></form>}
    {step === 'password' && <form onSubmit={savePassword} className="auth-form"><label>Create password<div className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 12 characters" required /><button type="button" className="field-action" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label><label>Confirm password<div className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} placeholder="Repeat your password" required /></div></label><button className="primary-button" disabled={loading}>{loading ? 'Activating…' : <>Activate and continue <ArrowRight size={18} /></>}</button></form>}
    {(error || message) && <div className={error ? 'form-error' : 'form-success'} role="status">{error || message}</div>}
    <p className="auth-note">Only an approved account can be activated. Your OTP is never shown in the app or stored as plain text.</p>
  </section></main>;
}
