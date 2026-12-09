import { useEffect, useState } from 'react';
import { ArrowUpRight, BriefcaseBusiness, ClipboardCheck, CreditCard, Layers3, RefreshCw, ShieldCheck, Sparkles, UsersRound, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getData } from '../services/api';
import LoadingState from '../components/LoadingState';
import { useAuthStore } from '../store/authStore';

const roleLabel = (role) => ({ network_user: 'Member', client: 'Client', project_manager: 'Project Manager', shop_operator: 'Shop operator', franchise_manager: 'Franchise manager', administrator: 'Administrator', managing_director: 'Managing Director' }[role] || 'Zoesoma user');

function Stat({ icon: Icon, label, value, tone = '' }) { return <div className={`stat-card ${tone}`}><span className="stat-icon"><Icon size={19} /></span><div><small>{label}</small><strong>{value ?? '—'}</strong></div></div>; }

export default function DashboardPage() {
  const { user } = useAuthStore();
  const isAdmin = user.role === 'administrator' || user.role === 'managing_director';
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = async () => { setError(''); try {
    const endpoint = user.role === 'network_user' ? '/member-portal/earnings' : user.role === 'client' ? '/client-portal/dashboard' : user.role === 'administrator' || user.role === 'managing_director' ? '/admin/dashboard' : user.role === 'shop_operator' || user.role === 'franchise_manager' ? '/shop/context' : '/user';
    setData(await getData(endpoint));
  } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, [user.role]);
  const summary = data?.summary || data || {};
  if (!data && !error) return <LoadingState />;
  return <div className={`page-stack ${isAdmin ? 'admin-dashboard-mobile' : ''}`}>
    <header className="page-heading"><div><p className="eyebrow">{roleLabel(user.role).toUpperCase()} PORTAL</p><h1>Hello, {user.name?.split(' ')[0] || 'there'}</h1><p>Your Zoesoma workspace is ready.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh dashboard"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    <section className="welcome-panel"><div><span className="welcome-kicker"><Sparkles size={15} /> SECURE WORKSPACE</span><h2>One connected business workspace.</h2><p>Access the information and tools permitted for your account from one secure place.</p></div><ShieldCheck size={46} strokeWidth={1.4} /></section>
    <div className="stats-grid">
      {isAdmin ? <>
        <Stat icon={UsersRound} label="Total members" value={summary.total_members} />
        <Stat icon={UsersRound} label="Active members" value={summary.active_members} tone="stat-card--green" />
        <Stat icon={BriefcaseBusiness} label="Total clients" value={summary.total_clients} />
        <Stat icon={ClipboardCheck} label="Pending clients" value={summary.pending_clients} tone="stat-card--orange" />
      </> : <>
        <Stat icon={WalletCards} label="Recorded earnings" value={summary.total_earnings ?? summary.totalEarnings} tone="stat-card--orange" />
        <Stat icon={BriefcaseBusiness} label="Active projects" value={summary.active_project_count ?? summary.active_projects} />
        <Stat icon={UsersRound} label="Network members" value={summary.network_members ?? summary.total_members} />
        <Stat icon={CreditCard} label="Account status" value={user.status === 'active' ? 'Active' : user.status} tone="stat-card--green" />
      </>}
    </div>
    <section className="section-heading"><div><p className="eyebrow">QUICK ACCESS</p><h2>Continue where you left off</h2></div></section>
    <div className="quick-grid">
      {user.role === 'network_user' && <><Link to="/network" className="quick-card"><UsersRound size={21} /><span>View my network</span><ArrowUpRight size={17} /></Link><Link to="/earnings" className="quick-card"><WalletCards size={21} /><span>Review earnings</span><ArrowUpRight size={17} /></Link></>}
      {(user.role === 'client' || user.role === 'project_manager') && <Link to="/projects" className="quick-card"><Layers3 size={21} /><span>Open projects</span><ArrowUpRight size={17} /></Link>}
      {(user.role === 'shop_operator' || user.role === 'franchise_manager') && <Link to="/shop" className="quick-card"><CreditCard size={21} /><span>Open shop workspace</span><ArrowUpRight size={17} /></Link>}
      {(user.role === 'administrator' || user.role === 'managing_director') && <><Link to="/admin-member-applications" className="quick-card"><ClipboardCheck size={21} /><span>Member applications</span><ArrowUpRight size={17} /></Link><Link to="/admin-client-registrations" className="quick-card"><UsersRound size={21} /><span>Client registrations</span><ArrowUpRight size={17} /></Link><Link to="/admin-cards" className="quick-card"><CreditCard size={21} /><span>Membership cards</span><ArrowUpRight size={17} /></Link><Link to="/admin-notifications" className="quick-card"><ShieldCheck size={21} /><span>Approval notifications</span><ArrowUpRight size={17} /></Link></>}
      <Link to="/account" className="quick-card"><ShieldCheck size={21} /><span>Account and security</span><ArrowUpRight size={17} /></Link>
      <Link to="/portals" className="quick-card"><Layers3 size={21} /><span>View all authorized portals</span><ArrowUpRight size={17} /></Link>
    </div>
  </div>;
}
