import { useEffect, useMemo, useState } from 'react';
import { Download, FileBarChart, FileSpreadsheet, Printer, RefreshCw } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { getData } from '../services/api';

const categories = { members: { label: 'Members', endpoint: '/admin/member-applications' }, clients: { label: 'Clients', endpoint: '/admin/clients' } };

function recordsOf(data) { return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []; }
function dateOf(value) { return value ? new Date(value).toLocaleDateString() : '—'; }
function statusLabel(value) { return String(value || 'unknown').replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character])); }

export default function AdminReportsPage() {
  const [category, setCategory] = useState('members');
  const [filters, setFilters] = useState({ search: '', status: '', date_from: '', date_to: '' });
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ per_page: '1000' });
      Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
      setData(await getData(`${categories[category].endpoint}?${params.toString()}`));
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { void load(); }, [category, filters.search, filters.status, filters.date_from, filters.date_to]);
  const records = useMemo(() => recordsOf(data), [data]);
  const total = data?.total ?? records.length;
  const update = (key) => (event) => setFilters((current) => ({ ...current, [key]: event.target.value }));

  const reportHeaders = category === 'members' ? ['Name', 'Member ID', 'Registered by', 'Rank', 'Date submitted', 'Status'] : ['Name', 'Client ID', 'Category', 'Registered by / source', 'Date registered', 'Status'];
  const reportRows = records.map((record) => category === 'members'
    ? [record.full_name, record.registration_code, record.registered_by?.name, record.registered_by?.rank, dateOf(record.created_at), statusLabel(record.status)]
    : [record.full_name, record.client_code, statusLabel(record.client_type), record.registered_by?.name || (record.registration_source === 'website' ? 'Public website' : 'Member Portal'), dateOf(record.created_at), statusLabel(record.status)]);

  const exportExcel = () => {
    if (!records.length) return;
    const title = `Zoe Soma ${categories[category].label} Report`;
    const table = `<table><thead><tr>${reportHeaders.map((header) => `<th>${escapeHtml(header)}</th>`).join('')}</tr></thead><tbody>${reportRows.map((row) => `<tr>${row.map((value) => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;color:#123a50;padding:28px}header{border-bottom:4px solid #e28a21;padding-bottom:14px;margin-bottom:20px}header img{width:150px;height:70px;object-fit:contain;object-position:left center}h1{margin:8px 0 4px;font-size:22px}p{margin:0;color:#587887;font-size:12px}table{width:100%;border-collapse:collapse;font-size:11px}th{background:#123a50;color:#fff;text-align:left;padding:9px}td{border:1px solid #c9dfe5;padding:8px}tr:nth-child(even){background:#f2f8f9}</style></head><body><header><img src="${window.location.origin}/logo1.svg" alt="Zoe Soma Integrated Consultancy"><h1>${escapeHtml(title)}</h1><p>Generated ${escapeHtml(new Date().toLocaleString())} · ${records.length} records</p></header>${table}</body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `zoesoma-${category}-report-${new Date().toISOString().slice(0, 10)}.xls`; link.click(); URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    if (!records.length) return;
    const popup = window.open('', '_blank');
    if (!popup) { setError('Please allow pop-ups to print the report as a PDF.'); return; }
    const title = `Zoe Soma ${categories[category].label} Report`;
    const table = `<table><thead><tr>${reportHeaders.map((header) => `<th>${escapeHtml(header)}</th>`).join('')}</tr></thead><tbody>${reportRows.map((row) => `<tr>${row.map((value) => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    popup.document.write(`<!doctype html><html><head><title>${escapeHtml(title)}</title><style>@page{size:A4 landscape;margin:14mm}body{font-family:Arial,sans-serif;color:#123a50}header{display:flex;align-items:center;gap:18px;border-bottom:4px solid #e28a21;padding-bottom:12px;margin-bottom:20px}header img{width:135px;height:60px;object-fit:contain}h1{margin:0 0 4px;font-size:22px}p{margin:0;color:#587887;font-size:11px}table{width:100%;border-collapse:collapse;font-size:10px}th{background:#123a50;color:#fff;text-align:left;padding:8px}td{border:1px solid #c9dfe5;padding:7px}tr:nth-child(even){background:#f2f8f9}</style></head><body><header><img src="${window.location.origin}/logo1.svg" alt="Zoe Soma Integrated Consultancy"><div><h1>${escapeHtml(title)}</h1><p>Generated ${escapeHtml(new Date().toLocaleString())} · ${records.length} records</p></div></header>${table}<script>window.onload=function(){window.print();}</script></body></html>`);
    popup.document.close();
  };

  return <div className="page-stack">
    <header className="page-heading"><div><p className="eyebrow">MANAGEMENT REPORTING</p><h1>Reports</h1><p>Create real-time reports from member and client registration records.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh report"><RefreshCw size={18} /></button></header>
    <section className="report-mobile-panel"><div className="report-mobile-heading"><span className="stat-icon"><FileBarChart size={20} /></span><div><h2>{categories[category].label} report</h2><p>{total} records matching the selected filters.</p></div><div className="report-export-actions"><button className="secondary-button" onClick={exportExcel} disabled={!records.length}><FileSpreadsheet size={16} /> Excel</button><button className="secondary-button" onClick={exportPdf} disabled={!records.length}><Printer size={16} /> PDF</button></div></div><div className="report-mobile-tabs"><button className={category === 'members' ? 'is-selected' : ''} onClick={() => setCategory('members')}>Members</button><button className={category === 'clients' ? 'is-selected' : ''} onClick={() => setCategory('clients')}>Clients</button></div><div className="report-mobile-filters"><label><span>Search name or ID</span><input value={filters.search} onChange={update('search')} placeholder={category === 'members' ? 'Member name or registration ID' : 'Client name or client ID'} /></label><label><span>Status</span><select value={filters.status} onChange={update('status')}><option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label><label><span>From</span><input type="date" value={filters.date_from} onChange={update('date_from')} /></label><label><span>To</span><input type="date" value={filters.date_to} onChange={update('date_to')} /></label><button className="secondary-button" onClick={() => setFilters({ search: '', status: '', date_from: '', date_to: '' })}>Clear filters</button></div></section>
    {error && <div className="notice notice--error">{error}</div>}
    {loading && !data ? <LoadingState label="Loading live report..." /> : records.length === 0 ? <section className="empty-state"><FileBarChart size={26} /><strong>No matching records</strong><p>Try another search or date range.</p></section> : <section className="report-mobile-results">{records.map((record) => <article className="report-mobile-row" key={record.id}><span className="record-avatar">{String(record.full_name || 'ZS').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><div><strong>{record.full_name}</strong><small>{category === 'members' ? (record.registration_code || 'No registration ID') : (record.client_code || 'No client ID')}</small><small>{category === 'members' ? (record.registered_by?.name || 'Direct submission') : (record.registered_by?.name || (record.registration_source === 'website' ? 'Public website' : 'Member Portal'))}</small></div><span className={`report-status report-status--${record.status || 'unknown'}`}>{statusLabel(record.status)}</span></article>)}</section>}
  </div>;
}
