import { useEffect, useMemo, useState } from 'react';
import { Network, RefreshCw, UsersRound } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { getData } from '../services/api';

const recordsOf = (data) => Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
const initials = (name) => String(name || 'ZS').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
const rankClass = (rank) => String(rank || 'Entry Level').toLowerCase().replaceAll(' ', '-');

export default function AdminNetworkStructurePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const load = async () => { setError(''); try { setData(await getData('/admin/network-structure')); } catch (e) { setError(e.message); } };
  useEffect(() => { void load(); }, []);
  const users = useMemo(() => recordsOf(data), [data]);
  const visible = useMemo(() => { const query = search.trim().toLowerCase(); return users.filter((user) => !query || `${user.name || ''} ${user.rank || ''}`.toLowerCase().includes(query)); }, [users, search]);
  const approvedClients = users.reduce((total, user) => total + Number(user.approved_clients || 0), 0);
  const pendingClients = users.reduce((total, user) => total + Number(user.pending_clients || 0), 0);
  const approvedReferrals = users.reduce((total, user) => total + Number(user.approved_member_referrals || 0), 0);
  if (!data && !error) return <LoadingState label="Loading network structure..." />;
  return <div className="page-stack network-structure-mobile">
    <header className="page-heading"><div><p className="eyebrow">MEMBERS</p><h1>Network Structure</h1><p>Live referral ownership and approved network activity from the existing management system.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh network structure"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    <section className="network-live-summary-mobile"><article><span>Network users</span><strong>{users.length}</strong></article><article><span>Approved clients</span><strong>{approvedClients}</strong></article><article><span>Pending clients</span><strong>{pendingClients}</strong></article><article><span>Approved member referrals</span><strong>{approvedReferrals}</strong></article></section>
    <section className="network-structure-panel"><div className="network-structure-heading"><div><Network size={22} /><div><h2>Member network</h2><p>Actual referral ownership; no invented genealogy is shown.</p></div></div><label><span>Search members</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name or rank" /></label></div>{visible.length === 0 ? <div className="empty-state"><UsersRound size={25} /><strong>No network users found</strong><p>Try another member name or rank.</p></div> : <div className="network-live-list-mobile">{visible.map((user) => <article key={user.id}><div className="network-member-identity"><span className="record-avatar">{initials(user.name)}</span><div><strong>{user.name || 'Network user'}</strong><span className={`network-rank network-rank--${rankClass(user.rank)}`}>{user.rank || 'Entry Level'}</span></div></div><div className="network-member-stats"><span>Approved clients<strong>{user.approved_clients ?? 0}</strong></span><span>Pending clients<strong>{user.pending_clients ?? 0}</strong></span><span>Approved members<strong>{user.approved_member_referrals ?? 0}</strong></span></div><span className={`network-user-status network-user-status--${user.status || 'active'}`}>{user.status || 'active'}</span></article>)}</div>}</section>
  </div>;
}
