import { useEffect, useMemo, useState } from 'react';
import { Award, RefreshCw, Search } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { getData } from '../services/api';

function recordsOf(data) { return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []; }
function dateOf(value) { return value ? new Date(value).toLocaleString() : '—'; }
function eventLabel(value) { return value === 'manual_promotion' ? 'Admin promotion' : 'Automatic promotion'; }
function rankClass(value) { return String(value || 'entry').toLowerCase().replaceAll(' ', '-'); }

export default function AdminPromotionsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');

  const load = async () => {
    setError('');
    try { setData(await getData('/admin/promotions')); } catch (e) { setError(e.message); }
  };
  useEffect(() => { void load(); }, []);
  const records = useMemo(() => recordsOf(data), [data]);
  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    return records.filter((entry) => {
      const text = `${entry.member_name || ''} ${entry.previous_rank || ''} ${entry.new_rank || ''} ${entry.processed_by || ''}`.toLowerCase();
      return (!search || text.includes(search)) && (!type || entry.event_type === type);
    });
  }, [records, query, type]);
  const manualCount = records.filter((entry) => entry.event_type === 'manual_promotion').length;
  const automaticCount = records.filter((entry) => entry.event_type === 'automatic_promotion').length;

  if (!data && !error) return <LoadingState label="Loading promotion history..." />;
  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">MANAGEMENT</p><h1>Promotions</h1><p>Live, permanent records of automatic and administrator-authorized rank promotions.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh promotions"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    <section className="promotion-summary"><article><span>Total promotions</span><strong>{records.length}</strong></article><article><span>Admin promotions</span><strong>{manualCount}</strong></article><article><span>Automatic promotions</span><strong>{automaticCount}</strong></article></section>
    <section className="promotion-mobile-panel"><div className="promotion-mobile-filters"><label><Search size={16} /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search member or rank" /></label><select value={type} onChange={(event) => setType(event.target.value)} aria-label="Promotion type"><option value="">All promotion types</option><option value="manual_promotion">Admin promotions</option><option value="automatic_promotion">Automatic promotions</option></select></div>{visible.length === 0 ? <div className="empty-state"><Award size={25} /><strong>No promotion records found</strong><p>Try another member name, rank, or promotion type.</p></div> : <div className="promotion-mobile-list">{visible.map((entry, index) => <article className="promotion-mobile-card" key={entry.id || `${entry.member_name}-${entry.promoted_at}-${index}`}><div className="promotion-mobile-card__top"><span className="record-avatar">{String(entry.member_name || 'ZS').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><div><small className="promotion-field-label">Promoted member</small><strong>{entry.member_name || 'Network member'}</strong><small>{dateOf(entry.promoted_at)}</small></div><span className={`promotion-type promotion-type--${entry.event_type === 'manual_promotion' ? 'manual' : 'automatic'}`}>{eventLabel(entry.event_type)}</span></div><div className="promotion-mobile-card__ranks"><span><small>Previous rank</small><b className={`rank-badge rank-badge--${rankClass(entry.previous_rank)}`}>{entry.previous_rank || '—'}</b></span><span className="promotion-arrow">→</span><span><small>New rank</small><b className={`rank-badge rank-badge--${rankClass(entry.new_rank)}`}>{entry.new_rank || 'Entry Level'}</b></span></div><div className="promotion-mobile-card__reason"><small>Reason for promotion</small><p>{entry.reason || 'Qualification criteria met.'}</p></div><small className="promotion-authorized">Authorized by {entry.processed_by || 'Zoe Soma administration'}</small></article>)}</div>}</section>
  </div>;
}
