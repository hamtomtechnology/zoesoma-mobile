import { LockKeyhole, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export default function AccountPage() { const { user, logout } = useAuthStore(); const navigate = useNavigate(); const signOut = async () => { await logout(); navigate('/login'); };
  return <div className="page-stack"><header className="page-heading"><div><p className="eyebrow">ACCOUNT</p><h1>Your account</h1><p>Manage your secure Zoesoma session.</p></div></header><section className="account-hero"><span className="avatar avatar--large">{user?.name?.slice(0, 2).toUpperCase()}</span><div><h2>{user?.name}</h2><p>{user?.email}</p><span className="status-pill"><ShieldCheck size={14} /> {user?.status}</span></div></section><div className="account-list"><div><UserRound size={20} /><span><strong>Role</strong><small>{user?.role?.replaceAll('_', ' ')}</small></span></div><div><LockKeyhole size={20} /><span><strong>Security</strong><small>Use the existing portal to change your password.</small></span></div><button className="account-action account-action--danger" onClick={signOut}><LogOut size={20} /><span><strong>Sign out</strong><small>End this mobile session</small></span></button></div></div>;
}
