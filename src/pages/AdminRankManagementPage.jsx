import { useEffect, useMemo, useState } from 'react';
import { Check, RefreshCw, ShieldCheck, TrendingUp } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { getData, patchData } from '../services/api';

const rankOrder = ['Entry Level', 'Agent', 'Zoelite Agent', 'Diamond Manager'];

function nextRanks(rank) {
  const index = Math.max(0, rankOrder.indexOf(rank || 'Entry Level'));
  return rankOrder.slice(index + 1);
}

function progressText(progress) {
  if (!progress) return 'Qualification details are not available.';
  if (progress.current === null || progress.target === null) return progress.qualification;
  return `${progress.current} / ${progress.target} · ${progress.qualification}`;
}

function progressPercent(progress) {
  if (!progress || progress.current === null || progress.target === null || !progress.target) return 0;
  return Math.min(100, Math.max(0, Math.round((Number(progress.current) / Number(progress.target)) * 100)));
}

export default function AdminRankManagementPage() {
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [forms, setForms] = useState({});

  const load = async () => {
    setError('');
    try { setRecords(await getData('/admin/rank-management')); } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);

  const members = useMemo(() => Array.isArray(records) ? records : [], [records]);
  const activeMembers = members.filter((member) => member.status === 'active').length;
  const diamondManagers = members.filter((member) => member.rank === 'Diamond Manager').length;
  const readyForPromotion = members.filter((member) => progressPercent(member.progress) >= 100 && member.rank !== 'Diamond Manager').length;
  const setForm = (id, key, value) => setForms((current) => ({ ...current, [id]: { ...(current[id] || {}), [key]: value } }));

  const promote = async (member) => {
    const form = forms[member.id] || {};
    if (!form.new_rank || !form.reason?.trim()) { setError('Choose a higher rank and enter the management reason before promoting.'); return; }
    if (!window.confirm(`Promote ${member.name} to ${form.new_rank}? This action is recorded in rank history.`)) return;
    setSavingId(member.id); setError('');
    try {
      await patchData(`/admin/network-users/${member.id}/rank`, { new_rank: form.new_rank, reason: form.reason.trim() });
      setExpanded(null);
      await load();
    } catch (e) { setError(e.message); } finally { setSavingId(null); }
  };

  if (!records && !error) return <LoadingState label="Loading rank management..." />;
  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">MEMBERS</p><h1>Rank management</h1><p>Review live qualification progress and record authorized rank promotions through the existing workflow.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh rank management"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    <section className="notice notice--info"><ShieldCheck size={17} /><span>Promotions are auditable and use the same rank history, notifications and eligibility rules as the Managing Director web portal.</span></section>
    <section className="rank-management-summary"><article><span>Active members</span><strong>{activeMembers}</strong><small>Live network accounts</small></article><article><span>Diamond managers</span><strong>{diamondManagers}</strong><small>Current highest rank</small></article><article><span>Ready to review</span><strong>{readyForPromotion}</strong><small>Qualification target reached</small></article></section>
    <section className="rank-rules"><article><strong>Entry Level → Agent</strong><span>10 approved client registrations</span></article><article><strong>Agent → Zoelite Agent</strong><span>15 additional approved clients</span></article><article><strong>Zoelite Agent → Diamond Manager</strong><span>Verified development criteria required</span></article></section>
    {members.length === 0 && <section className="empty-state"><TrendingUp size={25} /><strong>No members available</strong><p>There are currently no network members to review.</p></section>}
    {members.length > 0 && <section className="record-list" aria-label="Rank management records">{members.map((member) => {
      const higherRanks = nextRanks(member.rank);
      const form = forms[member.id] || {};
      const isOpen = expanded === member.id;
      return <article className="rank-record" key={member.id}>
        <div className="rank-record__main"><span className="record-avatar">{String(member.name || 'ZS').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span className="record-copy"><strong>{member.name}</strong><small>{member.email || 'No email recorded'} · {member.approved_clients ?? 0} approved clients · {member.approved_member_referrals ?? 0} member referrals</small></span><span className="rank-badge">{member.rank || 'Entry Level'}</span></div>
        <div className="rank-record__progress"><small>Qualification progress</small><span>{progressText(member.progress)}</span>{progressPercent(member.progress) > 0 && <i className="rank-progress-bar"><b style={{ width: `${progressPercent(member.progress)}%` }} /></i>}</div>
        {higherRanks.length > 0 && <><button className="secondary-button rank-promote-toggle" onClick={() => setExpanded(isOpen ? null : member.id)}>{isOpen ? 'Close promotion' : 'Manage promotion'}</button>{isOpen && <div className="rank-promote-panel"><label><span>New rank</span><select value={form.new_rank || ''} onChange={(event) => setForm(member.id, 'new_rank', event.target.value)}><option value="">Select a higher rank</option>{higherRanks.map((rank) => <option key={rank} value={rank}>{rank}</option>)}</select></label><label><span>Management reason</span><textarea rows="3" value={form.reason || ''} onChange={(event) => setForm(member.id, 'reason', event.target.value)} placeholder="Explain the approved qualification or administrative decision" /></label><button className="primary-button" disabled={savingId === member.id} onClick={() => promote(member)}><Check size={17} /> {savingId === member.id ? 'Saving...' : 'Confirm promotion'}</button></div>}</>}
      </article>;
    })}</section>}
  </div>;
}
