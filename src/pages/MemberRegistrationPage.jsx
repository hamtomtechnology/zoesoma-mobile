import { useState } from 'react';
import { ArrowLeft, Check, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { postData } from '../services/api';

const today = () => new Date().toISOString().slice(0, 10);
const countries = ['Zimbabwe', 'Tanzania', 'Zambia', 'South Africa', 'Botswana', 'Malawi', 'Mozambique', 'Kenya', 'Uganda', 'Rwanda', 'Nigeria', 'Ghana', 'Other foreign country'];
const baseFields = [
  ['full_name', 'Full names', 'text', true], ['gender', 'Gender', 'select', true], ['national_id', 'National ID number', 'text', true],
  ['email', 'Email address', 'email', true], ['country', 'Country', 'country', false], ['primary_phone', 'Primary phone', 'tel', true],
  ['account_number', 'Account number', 'text', true], ['bank_name', 'Bank name', 'text', true], ['bank_branch_name', 'Bank branch name', 'text', true],
  ['occupation', 'Occupation / position', 'text', true], ['institution', 'Institution / school', 'text', true], ['location', 'District / location', 'text', true],
  ['beneficiary_full_name', 'Beneficiary full name', 'text', true], ['beneficiary_relationship', 'Beneficiary relationship', 'text', true], ['beneficiary_phone', 'Beneficiary phone', 'tel', true], ['beneficiary_national_id', 'Beneficiary National ID', 'text', true],
  ['next_of_kin_full_name', 'Next of kin full name', 'text', true], ['next_of_kin_relationship', 'Next of kin relationship', 'text', true], ['next_of_kin_phone', 'Next of kin phone', 'tel', true], ['next_of_kin_national_id', 'Next of kin National ID', 'text', true]
];

function Field({ name, label, kind = 'text', required, value, onChange }) {
  if (kind === 'select') return <label className="assisted-mobile-field"><span>{label}</span><select required={required} value={value || ''} onChange={(event) => onChange(name, event.target.value)}><option value="">Select {label.toLowerCase()}</option><option>Female</option><option>Male</option><option>Prefer not to say</option></select></label>;
  if (kind === 'country') return <label className="assisted-mobile-field"><span>{label}</span><select required={required} value={value || ''} onChange={(event) => onChange(name, event.target.value)}><option value="">Select country</option>{countries.map((country) => <option key={country}>{country}</option>)}</select></label>;
  return <label className="assisted-mobile-field"><span>{label}</span><input required={required} type={kind} step={name === 'subscription_fee' ? '0.01' : undefined} value={value || ''} onChange={(event) => onChange(name, event.target.value)} /></label>;
}

export default function MemberRegistrationPage({ type = 'member' }) {
  const navigate = useNavigate();
  const isClient = type === 'client';
  const [clientType, setClientType] = useState('non_civil');
  const [values, setValues] = useState({ signed_at: today(), ty30_currency: 'USD', client_type: 'non_civil' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const submit = async (event) => {
    event.preventDefault(); setSubmitting(true); setError('');
    const payload = { ...values, data_processing_consent: true, declaration_agreed: true, terms_agreed: true };
    if (!isClient) delete payload.terms_agreed;
    try { await postData(`/member-portal/${isClient ? 'clients' : 'members'}`, payload); setSuccess(true); } catch (e) { setError(e.message); } finally { setSubmitting(false); }
  };
  if (success) return <div className="page-stack assisted-mobile-page"><section className="assisted-mobile-panel assisted-mobile-success"><span className="assisted-mobile-success__icon"><Check size={28} /></span><p className="eyebrow">PENDING REVIEW</p><h2>Registration submitted</h2><p>The request is pending administrative approval. Portal credentials are issued after approval.</p><button className="primary-button" onClick={() => navigate(isClient ? '/clients' : '/members')}>View my {isClient ? 'clients' : 'members'}</button></section></div>;
  return <div className="page-stack assisted-mobile-page"><header className="page-heading"><div><p className="eyebrow">{isClient ? 'CLIENT MANAGEMENT' : 'MEMBER MANAGEMENT'}</p><h1>Register {isClient ? 'client' : 'member'}</h1><p>Complete the same registration workflow used by the Zoe Soma Member Portal. Your submission remains pending until approval.</p></div><button className="icon-button icon-button--outlined" onClick={() => navigate(-1)} aria-label="Go back"><ArrowLeft size={18} /></button></header>{error && <div className="notice notice--error">{error}</div>}<section className="assisted-mobile-panel"><div className="assisted-mobile-panel__heading"><div><p className="eyebrow">REGISTRATION DETAILS</p><h2>{isClient ? 'Client information' : 'Member information'}</h2></div><UserPlus size={28} /></div>{isClient && <div className="assisted-mobile-choice"><span>Client category</span><button type="button" className={clientType === 'civil' ? 'is-selected' : ''} onClick={() => { setClientType('civil'); update('client_type', 'civil'); }}>Civil servant</button><button type="button" className={clientType === 'non_civil' ? 'is-selected' : ''} onClick={() => { setClientType('non_civil'); update('client_type', 'non_civil'); }}>Non-civil servant</button></div>}<form className="assisted-mobile-form" onSubmit={submit}><div className="assisted-mobile-fields">{baseFields.slice(0, 12).map(([name, label, kind, required]) => <Field key={name} name={name} label={label} kind={kind} required={required} value={values[name]} onChange={update} />)}{!isClient && <Field name="subscription_fee" label="Monthly subscription fee (USD)" kind="number" required value={values.subscription_fee} onChange={update} />}{isClient && clientType === 'non_civil' && <><Field name="service_package" label="Service / membership package" required value={values.service_package} onChange={update} /><Field name="subscription_fee" label="Monthly subscription fee (USD)" kind="number" required value={values.subscription_fee} onChange={update} /><Field name="payment_method" label="Payment method" required value={values.payment_method} onChange={update} /></>}{isClient && clientType === 'civil' && <><Field name="employee_ec_number" label="Employee EC number" required value={values.employee_ec_number} onChange={update} /><Field name="employee_ec_check_digit" label="EC check digit" required value={values.employee_ec_check_digit} onChange={update} /><Field name="ministry_department" label="Ministry / department" required value={values.ministry_department} onChange={update} /><Field name="ty30_monthly_amount" label="TY30 monthly amount" kind="number" required value={values.ty30_monthly_amount} onChange={update} /><Field name="ty30_effective_start_date" label="TY30 effective start date" kind="date" required value={values.ty30_effective_start_date} onChange={update} /></>}</div><div className="assisted-mobile-subheading"><p className="eyebrow">BENEFICIARY AND NEXT OF KIN</p></div><div className="assisted-mobile-fields">{baseFields.slice(12).map(([name, label, kind, required]) => <Field key={name} name={name} label={label} kind={kind} required={required} value={values[name]} onChange={update} />)}<Field name="signed_at" label="Date" kind="date" required value={values.signed_at} onChange={update} /></div><button className="primary-button" disabled={submitting}>{submitting ? 'Submitting...' : `Submit ${isClient ? 'client' : 'member'} registration`}</button></form></section></div>;
}
