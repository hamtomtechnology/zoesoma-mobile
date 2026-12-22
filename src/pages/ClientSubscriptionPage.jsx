import { useEffect, useState } from "react";
import { CreditCard, Download, RefreshCw } from "lucide-react";
import LoadingState from "../components/LoadingState";
import { api, getData } from "../services/api";

const money = (value, currency = "USD") => `${currency} ${Number(value || 0).toFixed(2)}`;
const date = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value)) : "Not recorded";

export default function ClientSubscriptionPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = async () => {
    setError("");
    try { setData(await getData("/client-portal/subscription")); }
    catch (requestError) { setError(requestError.message); }
  };
  useEffect(() => { load(); }, []);

  const download = async (receipt) => {
    try {
      const response = await api.get(`/client-portal/subscription/receipts/${receipt.receipt_id}/pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data), link = document.createElement("a");
      link.href = url; link.download = `${receipt.receipt_number || "subscription-receipt"}.pdf`; link.click(); URL.revokeObjectURL(url);
    } catch (requestError) { setError(requestError.message); }
  };

  if (!data && !error) return <LoadingState label="Loading subscription details" />;
  const subscription = data?.subscription || {};
  return <section className="page-stack">
    <header className="page-heading"><div><span className="eyebrow">CLIENT SUBSCRIPTION</span><h1>Subscription &amp; receipts</h1><p>Subscription payments are separate from agricultural investment capital and project returns.</p></div><button className="secondary-button" onClick={load}><RefreshCw size={17} /> Refresh</button></header>
    {error && <div className="error-banner">{error}</div>}
    <div className="summary-grid"><article className="summary-card"><CreditCard size={20} /><span>Status</span><strong>{subscription.status || "Not started"}</strong><small>{subscription.required ? "Required for this client account" : "No subscription requirement recorded"}</small></article><article className="summary-card"><span>Monthly rate</span><strong>{money(subscription.monthly_amount)}</strong><small>Approved server pricing</small></article><article className="summary-card"><span>Expires</span><strong>{date(subscription.expires_at)}</strong><small>Renewals are recorded as new periods</small></article></div>
    <section className="content-card"><div className="section-heading"><div><h2>Subscription periods</h2><p>Original terms remain unchanged for each paid period.</p></div></div>{subscription.periods?.length ? subscription.periods.map((period) => <div className="data-row" key={period.id}><div><strong>{period.period_type} · {period.duration_months} months</strong><small>{date(period.starts_at)} – {date(period.ends_at)}</small></div><strong>{money(period.total_amount, period.currency)}</strong></div>) : <p className="empty-copy">No subscription period has been activated yet.</p>}</section>
    <section className="content-card"><div className="section-heading"><div><h2>Official receipts</h2><p>Receipts are issued only after an administrator confirms a manual payment.</p></div></div>{subscription.payments?.length ? subscription.payments.map((payment) => <div className="data-row" key={payment.id}><div><strong>{payment.receipt_number || "Receipt pending"}</strong><small>{payment.payment_reference || "No reference"} · {date(payment.confirmed_at)}</small></div>{payment.receipt_id && <button className="secondary-button" onClick={() => download(payment)}><Download size={16} /> PDF</button>}</div>) : <p className="empty-copy">No subscription receipts yet.</p>}</section>
  </section>;
}
