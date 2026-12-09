import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, RefreshCw, X } from 'lucide-react';
import { deleteData, getData } from '../services/api';
import LoadingState from '../components/LoadingState';
import { useAuthStore } from '../store/authStore';
import { Link } from 'react-router-dom';

const configs = {
  network: { eyebrow: 'MEMBER NETWORK', title: 'My network', description: 'Your authorized referral and generation information.', endpoint: '/member-portal/network' },
  earnings: { eyebrow: 'MEMBER EARNINGS', title: 'Earnings', description: 'Backend-recorded commission activity for your account.', endpoint: '/member-portal/earnings' },
  projects: { eyebrow: 'PROJECTS', title: 'Projects', description: 'Your authorized project participation and updates.', endpoint: '/client-portal/projects' },
  shop: { eyebrow: 'SHOP WORKSPACE', title: 'Shop', description: 'Your assigned shop context and retail tools.', endpoint: '/shop/context' },
  notifications: { eyebrow: 'NOTIFICATIONS', title: 'Notifications', description: 'Updates for the account currently signed in.', endpoint: '/member-portal/notifications' }
};

function recordsOf(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
}

function filterApprovalNotifications(notifications, memberQueue, clientQueue) {
  const memberNames = recordsOf(memberQueue).map((record) => String(record.full_name || record.name || '').trim().toLowerCase()).filter(Boolean);
  const clientNames = recordsOf(clientQueue).map((record) => String(record.full_name || record.name || '').trim().toLowerCase()).filter(Boolean);
  return recordsOf(notifications).filter((notification) => {
    const type = String(notification.type || '');
    const message = `${notification.title || ''} ${notification.message || ''}`.toLowerCase();
    if (type === 'member_registration_submitted' || type === 'initial_diamond_submitted') return memberNames.some((name) => message.includes(name));
    if (type === 'client_registration_submitted') return clientNames.some((name) => message.includes(name));
    return true;
  });
}

export default function DataPage({ type }) {
  const config = configs[type]; const { user } = useAuthStore(); const [data, setData] = useState(null); const [error, setError] = useState(''); const [deletingId, setDeletingId] = useState(null);
  const endpoint = type === 'notifications' ? (user?.role === 'client' ? '/client-portal/notifications' : user?.role === 'administrator' || user?.role === 'managing_director' ? '/admin/notifications' : '/member-portal/notifications') : config.endpoint;
  const load = async () => { setError(''); try {
    if (type === 'notifications' && (user?.role === 'administrator' || user?.role === 'managing_director')) {
      const [notifications, memberQueue, clientQueue] = await Promise.all([getData(endpoint), getData('/admin/member-applications?status=pending&per_page=1000'), getData('/admin/clients?status=pending&per_page=1000')]);
      setData(filterApprovalNotifications(notifications, memberQueue, clientQueue));
    } else setData(await getData(endpoint));
  } catch (e) { setError(e.message); } };
  const dismissNotification = async (notificationId) => {
    if (!notificationId || deletingId) return;
    setDeletingId(notificationId); setError('');
    try {
      const prefix = user?.role === 'administrator' || user?.role === 'managing_director' ? '/admin/notifications' : '/member-portal/notifications';
      await deleteData(`${prefix}/${encodeURIComponent(notificationId)}`);
      setData((current) => recordsOf(current).filter((notification) => String(notification.id) !== String(notificationId)));
    } catch (e) { setError(e.message); } finally { setDeletingId(null); }
  };
  useEffect(() => { load(); }, [endpoint]);
  const notificationRows = type === 'notifications' ? recordsOf(data) : [];
  return <div className="page-stack"><header className="page-heading"><div><p className="eyebrow">{config.eyebrow}</p><h1>{config.title}</h1><p>{config.description}</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh"><RefreshCw size={18} /></button></header>{error && <div className="notice notice--error">{error}</div>}{!data && !error ? <LoadingState /> : type === 'notifications' ? <section className="notification-list">{notificationRows.length === 0 ? <div className="empty-state"><CheckCircle2 size={26} /><strong>No pending approval notifications</strong><p>Approval requests disappear here after they are approved or rejected.</p></div> : notificationRows.map((notification) => { const reviewPath = notification.type === 'client_registration_submitted' ? '/admin-client-registrations' : notification.type === 'member_registration_submitted' || notification.type === 'initial_diamond_submitted' ? '/admin-member-applications' : null; return <article className="notification-card" key={notification.id}><span className="notification-card__icon"><Bell size={18} /></span><div><strong>{notification.title || 'Notification'}</strong><p>{notification.message || 'A new update is available.'}</p><small>{notification.created_at ? new Date(notification.created_at).toLocaleString() : 'Recent update'}</small>{reviewPath && <Link className="notification-card__action" to={reviewPath}>Review request</Link>}</div><button className="notification-card__dismiss" type="button" onClick={() => dismissNotification(notification.id)} disabled={deletingId === notification.id} aria-label="Dismiss notification" title="Dismiss notification"><X size={17} /></button></article>; })}</section> : <section className="data-surface"><div className="data-surface__title"><span>Live backend data</span><small>Only information authorized for this account is shown.</small></div><pre>{JSON.stringify(data || {}, null, 2)}</pre></section>}</div>;
}
