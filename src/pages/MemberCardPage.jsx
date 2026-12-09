import { useEffect, useState } from 'react';
import LoadingState from '../components/LoadingState';
import { getData } from '../services/api';
import { MembershipCardPreview } from './MembershipCardsPage';

export default function MemberCardPage() {
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { getData('/member-portal/membership-card').then(setCard).catch((e) => setError(e.message)); }, []);
  if (!card && !error) return <LoadingState label="Loading your membership card..." />;
  if (error) return <div className="page-stack"><header className="page-heading"><div><p className="eyebrow">MEMBERSHIP CARD</p><h1>My Membership Card</h1></div></header><div className="notice notice--error">{error}</div></div>;
  return <MembershipCardPreview card={card} onBack={() => undefined} />;
}
