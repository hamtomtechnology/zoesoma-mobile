import { useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import { getData } from '../services/api';

const configs = {
  'admin-members': { eyebrow: 'MEMBER DIRECTORY', title: 'All members', description: 'Authorized member records from the existing management system.', endpoint: '/admin/members', collection: 'members' },
  'admin-member-applications': { eyebrow: 'MEMBERS', title: 'Member applications', description: 'Pending member registrations awaiting administrative approval.', endpoint: '/admin/member-applications?status=pending', collection: 'applications', emptyTitle: 'No pending registrations', emptyDescription: 'There are currently no member registrations awaiting approval.' },
  'admin-rank-management': { eyebrow: 'MEMBERS', title: 'Rank management', description: 'Current ranks and qualification progress from the live network.', endpoint: '/admin/rank-management', collection: 'members' },
  'admin-network-structure': { eyebrow: 'MEMBERS', title: 'Network structure', description: 'Review the live member network and its relationships.', endpoint: '/admin/network-structure', collection: 'members' },
  'admin-clients': { eyebrow: 'CLIENT DIRECTORY', title: 'All clients', description: 'Authorized client records from the existing management system.', endpoint: '/admin/clients', collection: 'clients' },
  'admin-client-registrations': { eyebrow: 'CLIENTS', title: 'Client registrations', description: 'Pending client registrations awaiting administrative approval.', endpoint: '/admin/clients?status=pending', collection: 'clients', emptyTitle: 'No pending registrations', emptyDescription: 'There are currently no client registrations awaiting approval.' },
  'admin-client-inductions': { eyebrow: 'CLIENTS', title: 'Client inductions', description: 'Track civil-servant induction records from the live system.', endpoint: '/admin/client-inductions', collection: 'inductions' },
  'admin-promotions': { eyebrow: 'MANAGEMENT', title: 'Promotions', description: 'Review official promotion history from the live network.', endpoint: '/admin/promotions', collection: 'promotions' },
  'admin-reports': { eyebrow: 'MANAGEMENT', title: 'Reports', description: 'Live member and client registration reports.', endpoint: '/admin/dashboard', collection: null },
  'admin-activity': { eyebrow: 'MANAGEMENT', title: 'Activity log', description: 'The administrative activity register remains governed by the existing web portal controls.', endpoint: null, collection: null },
  'admin-users': { eyebrow: 'ADMINISTRATION', title: 'Admin users', description: 'The existing administrator directory is protected by the web portal controls.', endpoint: null, collection: null },
  'admin-settings': { eyebrow: 'ADMINISTRATION', title: 'System settings', description: 'System settings remain governed by the existing web portal controls.', endpoint: null, collection: null },
  'admin-assisted-registrations': { eyebrow: 'REGISTRATION', title: 'Assisted registration', description: 'Pending assisted member registrations awaiting administrative approval.', endpoint: '/admin/member-applications?status=pending', collection: 'applications' },
  'admin-projects': { eyebrow: 'CLIENT CORNER', title: 'Project batches', description: 'View the existing batches and project sectors.', endpoint: '/admin/client-corner/batches', collection: 'batches' },
  'admin-cards': { eyebrow: 'MEMBERSHIP CARDS', title: 'Membership cards', description: 'View issued cards linked to approved members.', endpoint: '/admin/membership-cards', collection: 'cards' },
  'admin-shop-assignments': { eyebrow: 'MANAGEMENT', title: 'Shop assignments', description: 'Review franchises, shops and assigned shop operators.', endpoint: '/admin/shop-operators', collection: 'operators' },
  'admin-news': { eyebrow: 'NEWSROOM', title: 'News updates', description: 'Review the company updates managed through the existing CMS.', endpoint: '/admin/news', collection: 'news' },
  'admin-notifications': { eyebrow: 'ADMINISTRATION', title: 'Notifications', description: 'Administrative notifications from the existing Zoesoma backend.', endpoint: '/admin/notifications', collection: 'notifications' },
  'admin-operations': { eyebrow: 'MANAGEMENT', title: 'Operations dashboard', description: 'Management statistics from the existing Zoesoma backend.', endpoint: '/admin/dashboard', collection: null }
};

function recordsOf(data, collection) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  if (collection && Array.isArray(data[collection])) return data[collection];
  if (Array.isArray(data.data)) return data.data;
  return [];
}

function labelOf(record) {
  return record.full_name || record.name || record.title || record.package_name || record.member_name || record.client_name || record.registration_code || record.member_code || record.client_code || record.id || 'Record';
}

function secondaryOf(record) {
  return record.email || record.member_code || record.client_code || record.project_key || record.message || record.description || record.registration_source || record.created_at || 'Authorized record';
}

function detailPath(type, record) {
  if (!record?.id) return null;
  if (type === 'admin-members') return `/admin-members/${record.id}`;
  if (type === 'admin-clients' || type === 'admin-client-registrations') return `/admin-clients/${record.id}`;
  if (type === 'admin-member-applications' || type === 'admin-assisted-registrations') return `/admin-member-applications/${record.id}`;
  return null;
}

export default function AdminResourcePage({ type }) {
  const config = configs[type];
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = async () => {
    setError('');
    if (!config.endpoint) return;
    try { setData(await getData(config.endpoint)); } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, [config.endpoint]);
  const records = useMemo(() => recordsOf(data, config.collection), [data, config.collection]);
  if (config.endpoint && !data && !error) return <LoadingState label="Loading authorized records..." />;
  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">{config.eyebrow}</p><h1>{config.title}</h1><p>{config.description}</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    {!config.endpoint && <section className="empty-state"><strong>Available in the existing web portal</strong><p>This mobile navigation mirrors the Admin Portal. This control is intentionally not exposed as a mobile API action yet.</p></section>}
    {!error && config.endpoint && records.length > 0 && <section className="record-list" aria-label={config.title}>{records.map((record, index) => { const path = detailPath(type, record); const row = <><span className="record-avatar">{String(labelOf(record)).slice(0, 2).toUpperCase()}</span><span className="record-copy"><strong>{labelOf(record)}</strong><small>{secondaryOf(record)}</small></span><span className="record-meta">{path ? 'Details' : (record.status || record.rank || record.current_rank || record.issuance_status || '')}</span></>; return path ? <button className="record-row record-row--button" key={record.id || index} onClick={() => navigate(path)}>{row}</button> : <article className="record-row" key={record.id || index}>{row}</article>; })}</section>}
    {!error && config.endpoint && records.length === 0 && <section className="empty-state"><strong>{config.emptyTitle || 'No records to display'}</strong><p>{config.emptyDescription || 'The backend returned no records for this authorized workspace.'}</p></section>}
  </div>;
}

export { configs };
