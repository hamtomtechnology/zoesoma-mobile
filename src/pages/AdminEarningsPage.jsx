import { useEffect, useState } from 'react';
import { CheckCircle2, DollarSign, Eye, RefreshCw, Search, WalletCards, X } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { getData, patchData } from '../services/api';

const money = (value) => `USD ${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dateOf = (value) => value ? new Date(value).toLocaleString() : '—';
const recordsOf = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];

export default function AdminEarningsPage() {
  const [data, setData] = useState(null);
  const [detail, setDetail] = useState(null);
  const [query, setQuery] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);

  const load = async () => { setError(''); setLoading(true); try { const params = new URLSearchParams(); if (query.trim()) params.set('search', query.trim()); if (paymentStatus) params.set('payment_status', paymentStatus); setData(await getData(`/admin/earnings${params.toString() ? `?${params.toString()}` : ''}`)); } catch (e) { setError(e.message); } finally { setLoading(false); } };
  useEffect(() => { const timer = window.setTimeout(() => void load(), 180); return () => window.clearTimeout(timer); }, [query, paymentStatus]);
  const openMember = async (memberId) => { setError(''); try { setDetail({ loading: true }); setDetail(await getData(`/admin/earnings/members/${encodeURIComponent(memberId)}${paymentStatus ? `?payment_status=${encodeURIComponent(paymentStatus)}` : ''}`)); } catch (e) { setDetail(null); setError(e.message); } };
  const markPaid = async (record) => { if (!window.confirm('Confirm that this individual earning has been paid? This action is recorded against the administrator account.')) return; setSaving(record.id); try { const endpoint = record.source === 'member_registration_commission' ? `/admin/member-registration-commissions/${encodeURIComponent(record.id)}/mark-paid` : `/admin/earnings/${encodeURIComponent(record.id)}/mark-paid`; await patchData(endpoint, {}); if (detail?.member?.id) await openMember(detail.member.id); await load(); } catch (e) { setError(e.message); } finally { setSaving(null); } };
  if (loading && !data) return <LoadingState label="Loading payment totals..." />;
  const summary = data?.summary || {};
  const members = recordsOf(data?.members);
  const detailSummary = detail?.summary || {};
  return <div className="page-stack admin-earnings-mobile">
    <header className="page-heading"><div><p className="eyebrow">MANAGEMENT</p><h1>Earnings &amp; Payments</h1><p>Member bonus and commission totals calculated by the live Zoe Soma payment system.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh payments"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    <section className="earning-mobile-summary"><article><span><DollarSign size={15} /> Total earned</span><strong>{money(summary.total_earned)}</strong><small>Across visible payment items</small></article><article className="earning-mobile-summary--unpaid"><span><WalletCards size={15} /> Awaiting payment</span><strong>{money(summary.total_unpaid)}</strong><small>Amounts still to be paid</small></article><article className="earning-mobile-summary--paid"><span><CheckCircle2 size={15} /> Paid</span><strong>{money(summary.total_paid)}</strong><small>Payments recorded</small></article></section>
    <section className="earning-mobile-panel"><div className="earning-mobile-filters"><label><Search size={17} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search member, registration or client" /></label><select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} aria-label="Payment status"><option value="">All payment statuses</option><option value="unpaid">Awaiting payment</option><option value="paid">Paid</option></select></div>{members.length === 0 ? <div className="empty-state"><WalletCards size={25} /><strong>No member payment records found</strong><p>Approved member registrations will appear here when they create a commission.</p></div> : <div className="earning-member-list">{members.map((member) => <button className="earning-member-card" key={member.id} onClick={() => openMember(member.id)}><span className="record-avatar">{String(member.name || 'ZS').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span className="earning-member-copy"><strong>{member.name}</strong><small>{member.rank || 'Member'} · {member.payment_items ?? 0} payment items</small></span><span className="earning-member-values"><small>Awaiting payment</small><b>{money(member.total_unpaid)}</b><small>Total earned {money(member.total_earned)}</small></span><Eye size={18} /></button>)}</div>}</section>
    {detail && <div className="earning-detail-backdrop" role="dialog" aria-modal="true"><section className="earning-detail-modal"><button className="earning-detail-close" onClick={() => setDetail(null)} aria-label="Close payment breakdown"><X size={19} /></button>{detail.loading ? <LoadingState label="Loading payment breakdown..." /> : <><p className="eyebrow">PAYMENT BREAKDOWN</p><h2>{detail.member?.name || 'Member'} payments</h2><p className="earning-detail-meta">{detail.member?.rank || 'Member'} · {money(detailSummary.total_unpaid)} awaiting payment</p><div className="earning-detail-summary"><span>Total earned<strong>{money(detailSummary.total_earned)}</strong></span><span>Paid<strong>{money(detailSummary.total_paid)}</strong></span></div><div className="earning-detail-list">{recordsOf(detail.records).length === 0 ? <div className="empty-state"><strong>No matching payment items</strong><p>This member has no records under the selected status.</p></div> : recordsOf(detail.records).map((record) => <article key={`${record.source || 'earning'}-${record.id}`}><div><strong>{record.description || 'Member commission'}</strong><small>{record.reference || '—'} · {dateOf(record.earned_at)}</small></div><span><b>{money(record.amount)}</b><small className={`earning-status earning-status--${record.payment_status}`}>{record.payment_status}</small></span>{record.can_mark_paid && <button className="secondary-button" disabled={saving === record.id} onClick={() => markPaid(record)}>{saving === record.id ? 'Saving...' : 'Mark paid'}</button>}</article>)}</div><p className="earning-audit-note">Each payment action remains individually auditable.</p></>}</section></div>}
  </div>;
}
