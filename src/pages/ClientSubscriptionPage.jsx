import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, CalendarDays, CreditCard, Download, Eye, RefreshCw, ShieldCheck } from "lucide-react";
import LoadingState from "../components/LoadingState";
import ReceiptPreviewModal from "../components/ReceiptPreviewModal";
import { api, getData } from "../services/api";

const money = (value, currency = "USD") => `${currency} ${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (value) => value ? new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value)) : "Not recorded";
const readable = (value) => String(value || "").replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function ClientSubscriptionPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const load = useCallback(async () => { setError(""); try { setData(await getData("/client-portal/subscription")); } catch (requestError) { setError(requestError.message); } }, []);
  useEffect(() => { load(); }, [load]);
  const loadPdf = useCallback(async (id) => (await api.get(`/client-portal/subscription/receipts/${id}/pdf`, { responseType: "arraybuffer" })).data, []);
  const download = async (receipt) => { try { const response = await api.get(`/client-portal/subscription/receipts/${receipt.receipt_id}/pdf`, { responseType: "blob" }); const url = URL.createObjectURL(response.data); const link = document.createElement("a"); link.href = url; link.download = `${receipt.receipt_number || "subscription-receipt"}.pdf`; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); } catch (requestError) { setError(requestError.message); } };
  if (!data && !error) return <LoadingState label="Loading subscription details" />;
  const subscription = data?.subscription || {};
  const periods = Array.isArray(subscription.periods) ? subscription.periods : [];
  const payments = Array.isArray(subscription.payments) ? subscription.payments : [];
  const active = String(subscription.status || "").toLowerCase() === "active";
  return (
    <section className="page-stack client-subscription-mobile">
      <header className="client-subscription-hero"><div><span className="eyebrow">CLIENT FINANCIAL CONTROL</span><h1>Subscription &amp; receipts</h1><p>Your official subscription periods and receipts, presented securely in one place.</p></div><button type="button" className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh subscription"><RefreshCw size={18} /></button></header>
      {error && <div className="notice notice--error">{error}</div>}
      <section className="client-subscription-status-card"><div className={`client-subscription-status-icon ${active ? "is-active" : ""}`}><ShieldCheck size={23} /></div><div><span className="eyebrow">ACCOUNT STATUS</span><h2>{readable(subscription.status || "Not started")}</h2><p>{active ? "Your client subscription is active and your account remains in good standing." : "Your subscription status will update after an administrator confirms payment."}</p></div><span className={`client-subscription-status-badge ${active ? "is-active" : ""}`}>{active ? "Active" : readable(subscription.status || "Pending")}</span></section>
      <section className="client-subscription-stats"><article><CreditCard size={18} /><small>Monthly rate</small><strong>{money(subscription.monthly_amount, subscription.currency || "USD")}</strong><span>Approved client rate</span></article><article><CalendarDays size={18} /><small>Current period ends</small><strong>{date(subscription.expires_at)}</strong><span>Renewal extends your active period</span></article><article><BadgeCheck size={18} /><small>Receipts issued</small><strong>{payments.length}</strong><span>Official confirmed payments</span></article></section>
      <section className="client-subscription-panel"><div className="client-subscription-panel-heading"><div><span className="eyebrow">SUBSCRIPTION HISTORY</span><h2>Subscription periods</h2><p>Every paid period keeps its original approved financial terms.</p></div><span>{periods.length} period{periods.length === 1 ? "" : "s"}</span></div>{periods.length ? <div className="client-subscription-period-list">{periods.map((period, index) => <article key={period.id || `${period.starts_at}-${index}`}><div><small>{readable(period.period_type || "Subscription")}</small><strong>{period.duration_months || "—"} months</strong></div><div><small>Amount</small><strong>{money(period.total_amount, period.currency || subscription.currency || "USD")}</strong></div><div><small>Starts</small><strong>{date(period.starts_at)}</strong></div><div><small>Ends</small><strong>{date(period.ends_at)}</strong></div></article>)}</div> : <p className="empty-copy">No subscription period has been recorded yet.</p>}</section>
      <section className="client-subscription-panel client-receipts-mobile-card"><div className="client-subscription-panel-heading"><div><span className="eyebrow">OFFICIAL DOCUMENTS</span><h2>Receipts</h2><p>View a receipt securely in the app or download it for your records.</p></div><span>{payments.length} receipt{payments.length === 1 ? "" : "s"}</span></div>{payments.length ? <div className="mobile-receipt-list">{payments.map((payment) => <article className="mobile-receipt-row" key={payment.id || payment.receipt_id}><div className="mobile-receipt-identity"><span className="mobile-receipt-seal"><BadgeCheck size={17} /></span><div><strong>{payment.receipt_number || "Receipt pending"}</strong><small>{payment.payment_reference || "No reference"}</small></div></div><div className="mobile-receipt-meta"><span><small>Payment</small><b>{money(payment.amount, payment.currency || subscription.currency || "USD")}</b></span><span><small>Subscription ends</small><b>{date(payment.period_ends_at)}</b></span><span><small>Confirmed</small><b>{date(payment.confirmed_at)}</b></span></div>{payment.receipt_id && <div className="mobile-receipt-actions"><button type="button" className="secondary-button" onClick={() => setPreview(payment)}><Eye size={16} /> View receipt</button><button type="button" className="primary-button" onClick={() => download(payment)}><Download size={16} /> Download</button></div>}</article>)}</div> : <div className="client-subscription-empty"><CreditCard size={24} /><h3>No receipts yet</h3><p>Official receipts will appear here after a confirmed subscription payment.</p></div>}</section>
      {preview && <ReceiptPreviewModal receiptId={preview.receipt_id} onClose={() => setPreview(null)} onDownload={() => download(preview)} loadPdf={loadPdf} />}
    </section>
  );
}
