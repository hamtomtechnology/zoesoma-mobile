import { useEffect, useState } from 'react';
import { ArrowLeft, CreditCard, RefreshCw, ShieldCheck } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { getData } from '../services/api';

function cardRecords(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.cards)) return data.cards;
  return [];
}

function initials(name = '') { return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'ZS'; }

export function MembershipCardPreview({ card, onBack }) {
  const [side, setSide] = useState('front');
  const theme = card.theme || 'member';
  return <div className="card-preview-page">
    {onBack && <button className="back-link" onClick={onBack}><ArrowLeft size={17} /> Back to membership cards</button>}
    <header className="page-heading"><div><p className="eyebrow">MEMBERSHIP CARD</p><h1>{card.member_name}</h1><p>{card.membership_id} · {card.membership_category}</p></div></header>
    <div className="card-preview-switch" role="tablist" aria-label="Card sides"><button className={side === 'front' ? 'is-selected' : ''} onClick={() => setSide('front')}>Front</button><button className={side === 'back' ? 'is-selected' : ''} onClick={() => setSide('back')}>Back</button></div>
    {side === 'front' ? <article className={`membership-card membership-card--${theme}`}>
      <div className="membership-card__brand"><img src="/logo1.svg" alt="Zoesoma" /><span>ZOESOMA<br /><small>INTEGRATED CONSULTANCY</small></span></div>
      <span className="membership-card__label">MEMBER IDENTIFICATION</span>
      <div className="membership-card__rule" />
      <p className="membership-card__eyebrow">VIRTUAL MEMBERSHIP CARD</p>
      <h2>Official Member Identity</h2>
      <div className="membership-card__identity"><strong>{card.member_name}</strong><div><span><small>MEMBERSHIP ID</small>{card.membership_id}</span><span><small>CURRENT CATEGORY</small>{card.membership_category}</span></div></div>
    </article> : <article className="membership-card membership-card--back">
      <div className="membership-card__back-heading"><img src="/logo1.svg" alt="Zoesoma" /><div><p>SECURE MEMBERSHIP VERIFICATION</p><strong>{card.membership_id}</strong></div></div>
      <div className="membership-card__back-body"><p>Scan the QR code to verify this member's current status with Zoesoma.</p>{card.qr_code_data_uri && <img className="membership-card__qr" src={card.qr_code_data_uri} alt="Membership verification QR code" />}</div>
      <p className="membership-card__disclaimer">This card identifies a registered Zoesoma member. It is not a payment card.</p>
    </article>}
    <section className="card-detail-strip"><ShieldCheck size={18} /><span><strong>Live status</strong><small>{card.membership_status || 'Active'} · Issued {card.issued_at ? new Date(card.issued_at).toLocaleDateString() : 'by Zoesoma'}</small></span></section>
  </div>;
}

export default function MembershipCardsPage() {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [loadingCard, setLoadingCard] = useState(false);
  const load = async () => { setError(''); try { setData(await getData('/admin/membership-cards?per_page=100')); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);
  const records = cardRecords(data);
  const openCard = async (record) => {
    if (!record.member_id || record.issuance_status === 'not_issued' || record.issuance_status === 'revoked') return;
    setLoadingCard(true); setError('');
    try { setSelected(await getData(`/admin/members/${record.member_id}/membership-card-preview`)); } catch (e) { setError(e.message); }
    finally { setLoadingCard(false); }
  };
  if (!data && !error) return <LoadingState label="Loading membership cards..." />;
  if (selected) return <MembershipCardPreview card={selected} onBack={() => setSelected(null)} />;
  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">MEMBERSHIP CARDS</p><h1>All membership cards</h1><p>View the same live card records available to the Managing Director on the web portal.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh cards"><RefreshCw size={18} /></button></header>
    <section className="notice notice--info"><CreditCard size={18} /><span>Cards are read from the approved member records. A card cannot be previewed until the member is active and issued.</span></section>
    {error && <div className="notice notice--error">{error}</div>}
    {loadingCard && <div className="notice notice--info">Opening the live card preview...</div>}
    {!error && records.length > 0 && <section className="record-list membership-card-list" aria-label="Membership cards">{records.map((record) => <button className="record-row record-row--button" key={record.member_id} onClick={() => openCard(record)} disabled={record.issuance_status !== 'issued'}><span className={`record-avatar record-avatar--${record.issuance_status}`}>{initials(record.member_name)}</span><span className="record-copy"><strong>{record.member_name}</strong><small>{record.membership_id} · {record.membership_category || 'Entry Level'}</small></span><span className="record-meta membership-card-action">{record.issuance_status === 'issued' ? 'View' : record.issuance_status?.replace('_', ' ')}</span></button>)}</section>}
    {!error && records.length === 0 && <section className="empty-state"><strong>No membership card records</strong><p>The live backend returned no card records for this administrator account.</p></section>}
  </div>;
}
