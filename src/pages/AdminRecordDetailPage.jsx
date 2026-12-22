import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Pencil, RefreshCw, Save, ShieldCheck, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import LoadingState from '../components/LoadingState';
import { getData, patchData, postData } from '../services/api';

const details = {
  'admin-members': { title: 'Member details', endpoint: (id) => `/admin/members/${id}` },
  'admin-clients': { title: 'Client details', endpoint: (id) => `/admin/clients/${id}` },
  'admin-member-applications': { title: 'Member application', endpoint: (id) => `/admin/member-applications/${id}` }
};

const fields = ['full_name', 'name', 'member_code', 'client_code', 'registration_code', 'email', 'primary_phone', 'phone', 'current_rank', 'rank', 'client_type', 'registration_source', 'status', 'subscription_fee', 'date_of_birth', 'student_level', 'academic_year', 'annual_tuition_fee', 'tuition_currency', 'tuition_payment_schedule', 'district_province', 'occupation', 'institution', 'location', 'approved_at', 'created_at', 'updated_at'];
const labels = { full_name: 'Full name', name: 'Name', member_code: 'Membership ID', client_code: 'Client ID', registration_code: 'Registration code', email: 'Email', primary_phone: 'Phone', phone: 'Phone', current_rank: 'Current rank', rank: 'Rank', client_type: 'Client type', registration_source: 'Registration source', status: 'Status', subscription_fee: 'Subscription fee', date_of_birth: 'Date of birth', student_level: 'Class / level', academic_year: 'Academic year', annual_tuition_fee: 'Annual tuition fee', tuition_currency: 'Tuition currency', tuition_payment_schedule: 'Payment schedule', district_province: 'District / province', occupation: 'Occupation', institution: 'Institution', location: 'Location', approved_at: 'Approved at', created_at: 'Created at', updated_at: 'Updated at', account_number: 'Account number', bank_name: 'Bank name', bank_branch_name: 'Bank branch name', landline: 'Landline', country: 'Country' };
const editFields = {
  'admin-members': ['full_name', 'email', 'primary_phone', 'account_number', 'bank_name', 'bank_branch_name', 'subscription_fee', 'country', 'district_province'],
  'admin-clients': ['full_name', 'email', 'primary_phone', 'landline', 'country', 'location', 'occupation', 'institution', 'bank_name', 'bank_branch_name', 'academic_year', 'annual_tuition_fee', 'tuition_currency', 'tuition_payment_schedule']
};

function valueOf(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function AdminRecordDetailPage({ type }) {
  const navigate = useNavigate();
  const { recordId } = useParams();
  const config = details[type];
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [credentialsMessage, setCredentialsMessage] = useState('');
  const [reason, setReason] = useState('');
  const [subscriptionPayment, setSubscriptionPayment] = useState({
    subscription_duration_months: '3',
    payment_method: 'Cash',
    payment_reference: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editValues, setEditValues] = useState({});

  const load = async () => { setError(''); try { setData(await getData(config.endpoint(recordId))); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, [recordId, type]);
  useEffect(() => { if (data && !editMode) setEditValues(Object.fromEntries((editFields[type] || []).map((field) => [field, data[field] ?? '']))); }, [data, type, editMode]);

  const pending = data?.status === 'pending';
  const canReview = pending && type !== 'admin-members';
  const canEdit = (type === 'admin-members' && data?.status === 'active') || (type === 'admin-clients' && data?.status === 'approved');
  const canResendCredentials = canEdit;
  const visibleFields = useMemo(() => fields.filter((field) => Object.prototype.hasOwnProperty.call(data || {}, field)), [data]);

  const review = async (action) => {
    if (action === 'reject' && reason.trim().length < 3) { setError('Enter a short reason before rejecting this registration.'); return; }
    if (!window.confirm(action === 'approve' ? 'Approve this registration and run the existing account, email and network workflow?' : 'Reject this registration?')) return;
    setSaving(true); setError(''); setActionMessage('');
    try {
      const endpoint = type === 'admin-clients' ? `/admin/clients/${recordId}/${action}` : `/admin/member-applications/${recordId}/${action}`;
      const payload = action === 'reject'
        ? { custom_reason: reason.trim() }
        : (type === 'admin-clients' ? subscriptionPayment : {});
      await patchData(endpoint, payload);
      setActionMessage(action === 'approve' ? 'Registration approved successfully.' : 'Registration rejected successfully.');
      window.dispatchEvent(new Event('pending-approvals-changed'));
      await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  const resendCredentials = async () => {
    if (!window.confirm('Send fresh temporary portal credentials to this account email?')) return;
    setSaving(true); setError(''); setCredentialsMessage('');
    try {
      const endpoint = type === 'admin-members' ? `/admin/members/${recordId}/resend-credentials` : `/admin/clients/${recordId}/resend-credentials`;
      await postData(endpoint, {});
      setCredentialsMessage('Fresh temporary credentials were sent to the account email. The next login will require a password change.');
      await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  const saveDetails = async (event) => {
    event.preventDefault();
    setSaving(true); setError(''); setActionMessage('');
    try {
      const endpoint = type === 'admin-members' ? `/admin/members/${recordId}/account-details` : `/admin/clients/${recordId}/account-details`;
      const updated = await patchData(endpoint, editValues);
      setData(updated); setEditMode(false); setActionMessage('Account details updated successfully.');
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  };

  if (!data && !error) return <LoadingState label="Loading record details..." />;
  return <div className="page-stack">
    <button className="back-link" onClick={() => navigate(-1)}><ArrowLeft size={17} /> Back to list</button>
    <header className="page-heading"><div><p className="eyebrow">ZOESOMA ADMINISTRATION</p><h1>{config.title}</h1><p>Live record details from the existing management workflow.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh details"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    {actionMessage && <div className="notice notice--info">{actionMessage}</div>}
    {credentialsMessage && <div className="notice notice--info">{credentialsMessage}</div>}
    {data && <>
      <section className="detail-hero"><span className="avatar avatar--large">{(data.full_name || data.name || 'ZS').split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><div><h2>{data.full_name || data.name || 'Authorized record'}</h2><p>{data.member_code || data.client_code || data.registration_code || 'Live record'}</p></div><span className="status-pill">{data.status || 'Active'}</span></section>
      {canReview && <section className="review-panel"><div><p className="eyebrow">PENDING REVIEW</p><h2>Registration actions</h2><p>These actions use the existing approval workflow, including account creation, notifications and network attribution.</p></div>{type === 'admin-clients' && <div className="subscription-approval-form"><strong>Record cash subscription payment</strong><small>The server calculates the amount and issues the official receipt after approval.</small><div className="edit-grid"><label><span>Duration</span><select value={subscriptionPayment.subscription_duration_months} onChange={(event) => setSubscriptionPayment((current) => ({ ...current, subscription_duration_months: event.target.value }))}><option value="3">3 months</option><option value="6">6 months</option><option value="9">9 months</option><option value="12">12 months</option></select></label><label><span>Payment method</span><select value={subscriptionPayment.payment_method} onChange={(event) => setSubscriptionPayment((current) => ({ ...current, payment_method: event.target.value }))}><option>Cash</option><option>Bank transfer</option><option>Mobile money</option><option>Other</option></select></label><label><span>Payment reference / receipt number</span><input required value={subscriptionPayment.payment_reference} onChange={(event) => setSubscriptionPayment((current) => ({ ...current, payment_reference: event.target.value }))} placeholder="Office receipt number" /></label><label><span>Notes (optional)</span><input value={subscriptionPayment.notes} onChange={(event) => setSubscriptionPayment((current) => ({ ...current, notes: event.target.value }))} /></label></div></div>}<div className="review-actions"><button className="primary-button" disabled={saving || (type === 'admin-clients' && !subscriptionPayment.payment_reference.trim())} onClick={() => review('approve')}><Check size={17} /> Approve{type === 'admin-clients' ? ' & issue receipt' : ''}</button><div className="reject-action"><input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason if rejecting" /><button className="danger-button" disabled={saving} onClick={() => review('reject')}><X size={17} /> Reject</button></div></div></section>}
      {canEdit && !editMode && <button className="secondary-button edit-details-button" onClick={() => setEditMode(true)}><Pencil size={17} /> Edit account details</button>}
      {canEdit && editMode && <form className="edit-panel" onSubmit={saveDetails}><div><p className="eyebrow">EDIT ACCOUNT</p><h2>Correct account details</h2><p>Changes are saved through the existing Managing Director workflow.</p></div><div className="edit-grid">{editFields[type].map((field) => <label key={field}><span>{labels[field] || field.replaceAll('_', ' ')}</span><input required={['full_name', 'email', 'primary_phone'].includes(field)} type={field === 'email' ? 'email' : field === 'subscription_fee' ? 'number' : 'text'} step={field === 'subscription_fee' ? '0.01' : undefined} value={editValues[field] ?? ''} onChange={(event) => setEditValues((current) => ({ ...current, [field]: event.target.value }))} /></label>)}</div><div className="edit-actions"><button type="button" className="secondary-button" onClick={() => setEditMode(false)} disabled={saving}><X size={17} /> Cancel</button><button type="submit" className="primary-button" disabled={saving}><Save size={17} /> Save changes</button></div></form>}
      {canResendCredentials && <section className="credential-panel"><div><p className="eyebrow">PORTAL ACCESS</p><h2>Resend credentials</h2><p>Send a fresh temporary password through the existing secure email workflow.</p></div><button className="primary-button" disabled={saving} onClick={resendCredentials}>Resend credentials</button></section>}
      <section className="detail-grid">{visibleFields.map((field) => <div className="detail-field" key={field}><small>{labels[field] || field.replaceAll('_', ' ')}</small><strong>{valueOf(data[field])}</strong></div>)}</section>
      <section className="notice notice--info"><ShieldCheck size={17} /><span>Private credentials, national identifiers and financial account numbers are not displayed in the mobile view.</span></section>
    </>}
  </div>;
}
