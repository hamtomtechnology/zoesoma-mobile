import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BrandMark from '../components/BrandMark';
import { postData } from '../services/api';
import { useAuthStore } from '../store/authStore';

export default function ActivationPage() {
  const navigate = useNavigate();
  const activate = useAuthStore((state) => state.activate);
  // The existing web portals start with the login email + SMS code that was
  // sent when the approved account was created. Resending is optional.
  const [step, setStep] = useState('otp');
  const [identifier, setIdentifier] = useState('');
  const [otpDigits, setOtpDigits] = useState(() => Array(6).fill(''));
  const [setupToken, setSetupToken] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef([]);
  const otp = otpDigits.join('');

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = window.setInterval(() => setResendIn((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [resendIn]);

  const resendCode = async () => {
    if (resendIn > 0 || loading) return;
    setLoading(true); setError(''); setMessage('');
    try {
      await postData('/activation/resend', { identifier: identifier.trim() });
      setMessage('A new activation code has been sent by SMS.');
      setResendIn(60);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    if (otp.length !== 6) { setError('Enter the six-digit code sent to your phone.'); return; }
    setLoading(true); setError(''); setMessage('');
    try {
      const result = await postData('/activation/verify', { identifier: identifier.trim(), otp });
      if (!result?.setup_token) throw new Error('The server could not create an activation session. Please request a new code.');
      setSetupToken(result.setup_token);
      setMessage('Code verified by Zoe Soma. Create your portal password to continue.');
      setStep('password');
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };

  const setOtpValue = (index, rawValue) => {
    const digits = String(rawValue || '').replace(/\D/g, '');
    if (!digits) {
      setOtpDigits((current) => current.map((digit, digitIndex) => digitIndex === index ? '' : digit));
      return;
    }
    setOtpDigits((current) => {
      const next = [...current];
      digits.slice(0, 6 - index).split('').forEach((digit, offset) => { next[index + offset] = digit; });
      return next;
    });
    otpRefs.current[Math.min(index + digits.length, 5)]?.focus();
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otpDigits[index] && index > 0) otpRefs.current[index - 1]?.focus();
    if (event.key === 'ArrowLeft' && index > 0) otpRefs.current[index - 1]?.focus();
    if (event.key === 'ArrowRight' && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpPaste = (event) => {
    const value = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!value) return;
    event.preventDefault();
    setOtpDigits(Array.from({ length: 6 }, (_, index) => value[index] || ''));
    otpRefs.current[Math.min(value.length, 6) - 1]?.focus();
  };

  useEffect(() => {
    if (step === 'otp') otpRefs.current[0]?.focus();
  }, [step]);

  const savePassword = async (event) => {
    event.preventDefault();
    if (password !== passwordConfirmation) { setError('The passwords do not match.'); return; }
    setLoading(true); setError('');
    try { await activate(identifier.trim(), setupToken, password); navigate('/', { replace: true }); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  };

  const isPasswordStep = step === 'password';

  return <main className="activation-page"><section className={`activation-card ${isPasswordStep ? 'activation-card--password' : ''}`}>
    <button type="button" className="auth-back" onClick={() => navigate('/login')} aria-label="Back to sign in"><ArrowLeft size={20} /></button>
    <BrandMark />
    <p className="eyebrow">SECURE ACCOUNT ACTIVATION</p>
    <h1 className="auth-title">{isPasswordStep ? 'Set your portal password' : 'Verify your account'}</h1>
    <p className="auth-intro">{isPasswordStep ? 'Create your password to open your Zoe Soma portal.' : 'Enter the Zoe Soma ID and six-digit code sent to your phone.'}</p>
    {step === 'otp' && <form onSubmit={verifyCode} className="auth-form"><label>Zoe Soma ID from your SMS<div className="input-wrap"><Mail size={18} /><input type="text" autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value.toUpperCase())} placeholder="ZS... or ZSC..." required /></div></label><label>SMS activation code<div className="otp-boxes" aria-label="Six digit SMS activation code">{otpDigits.map((digit, index) => <input key={index} ref={(element) => { otpRefs.current[index] = element; }} className="otp-digit" type="text" inputMode="numeric" maxLength={1} autoComplete={index === 0 ? 'one-time-code' : 'off'} aria-label={`OTP digit ${index + 1}`} value={digit} onChange={(event) => setOtpValue(index, event.target.value)} onKeyDown={(event) => handleOtpKeyDown(index, event)} onPaste={handleOtpPaste} />)}</div></label><button className="primary-button" disabled={loading || otp.length !== 6}>{loading ? 'Checking…' : <>Verify activation code <ArrowRight size={18} /></>}</button><button type="button" className="activation-resend" onClick={resendCode} disabled={loading || resendIn > 0}><RefreshCw size={16} /> {resendIn > 0 ? `Resend available in ${resendIn}s` : 'Resend activation code'}</button></form>}
    {step === 'password' && <form onSubmit={savePassword} className="auth-form"><label>Create password<div className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 12 characters" required /><button type="button" className="field-action" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label><label>Confirm password<div className="input-wrap"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} placeholder="Repeat your password" required /></div></label><button className="primary-button" disabled={loading}>{loading ? 'Activating…' : <>Activate and continue <ArrowRight size={18} /></>}</button></form>}
    {(error || message) && <div className={error ? 'form-error' : 'form-success'} role="status">{error || message}</div>}
    <p className="auth-note">The OTP is generated and checked by the Zoe Soma server. Only approved active accounts can continue.</p>
  </section></main>;
}
