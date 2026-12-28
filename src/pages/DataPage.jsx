import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Network as NetworkIcon,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import { deleteData, getData } from "../services/api";
import LoadingState from "../components/LoadingState";
import { useAuthStore } from "../store/authStore";
import { Link } from "react-router-dom";
import MineralSymbol from "../components/MineralSymbol";

const configs = {
  network: {
    eyebrow: "MEMBER NETWORK",
    title: "My network",
    description: "Your authorized referral and generation information.",
    endpoint: "/member-portal/network",
  },
  earnings: {
    eyebrow: "MEMBER EARNINGS",
    title: "Earnings",
    description: "Backend-recorded commission activity for your account.",
    endpoint: "/member-portal/earnings",
  },
  clients: {
    eyebrow: "CLIENT MANAGEMENT",
    title: "My clients",
    description: "Client registrations assigned to your member account.",
    endpoint: "/member-portal/clients",
  },
  members: {
    eyebrow: "MEMBER MANAGEMENT",
    title: "My members",
    description: "Member registrations assigned to your member account.",
    endpoint: "/member-portal/members",
  },
  progress: {
    eyebrow: "RANK JOURNEY",
    title: "My progress",
    description: "KPI progress toward your next approved rank promotion.",
    endpoint: "/member-portal/rank-progress",
  },
  promotions: {
    eyebrow: "OPPORTUNITIES",
    title: "Promotions",
    description:
      "Eligible campaigns and official promotion records from Zoe Soma.",
    endpoint: "/member-portal/promotions",
  },
  projects: {
    eyebrow: "PROJECTS",
    title: "Projects",
    description: "Your authorized project participation and updates.",
    endpoint: "/client-portal/projects",
  },
  shop: {
    eyebrow: "SHOP WORKSPACE",
    title: "Shop",
    description: "Your assigned shop context and retail tools.",
    endpoint: "/shop/context",
  },
  notifications: {
    eyebrow: "NOTIFICATIONS",
    title: "Notifications",
    description: "Updates for the account currently signed in.",
    endpoint: "/member-portal/notifications",
  },
};

function recordsOf(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
}

function filterApprovalNotifications(notifications, memberQueue, clientQueue) {
  const memberNames = recordsOf(memberQueue)
    .map((record) =>
      String(record.full_name || record.name || "")
        .trim()
        .toLowerCase()
    )
    .filter(Boolean);
  const clientNames = recordsOf(clientQueue)
    .map((record) =>
      String(record.full_name || record.name || "")
        .trim()
        .toLowerCase()
    )
    .filter(Boolean);
  return recordsOf(notifications).filter((notification) => {
    const type = String(notification.type || "");
    const message = `${notification.title || ""} ${
      notification.message || ""
    }`.toLowerCase();
    if (
      type === "member_registration_submitted" ||
      type === "initial_diamond_submitted"
    )
      return memberNames.some((name) => message.includes(name));
    if (type === "client_registration_submitted")
      return clientNames.some((name) => message.includes(name));
    return true;
  });
}

function approvalOutcome(notification) {
  const text = `${notification?.type || ""} ${notification?.title || ""} ${
    notification?.message || ""
  }`.toLowerCase();
  if (/\b(rejected|declined|denied|not approved|unsuccessful)\b/.test(text))
    return "rejected";
  if (
    /\b(approved|accepted|successful|successfully approved|activated)\b/.test(
      text
    )
  )
    return "approved";
  return null;
}

function filterMemberApprovalNotifications(notifications) {
  return recordsOf(notifications).filter((notification) => {
    const text = `${notification?.type || ""} ${notification?.title || ""} ${
      notification?.message || ""
    }`.toLowerCase();
    const outcome = approvalOutcome(notification);
    if (!outcome) return false;
    // Do not surface submission/pending notices in the member's outcome inbox.
    if (
      /\b(pending|submitted|awaiting|under review)\b/.test(text) &&
      !/\b(rejected|declined|denied|not approved)\b/.test(text)
    )
      return false;
    return /\b(registration|application|approval|approved|rejected|declined|denied|activated)\b/.test(
      text
    );
  });
}

const rankClass = (rank = "") =>
  String(rank)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "entry-level";
const rankLabel = (rank = "") =>
  String(rank || "Entry Level")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
const initials = (name = "") =>
  String(name || "ZS")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "ZS";

function networkMemberCard(member, generation, view) {
  const children = Array.isArray(member.children) ? member.children : [];
  const rank = member.rank || "Entry Level";
  return (
    <article
      className={`member-network-card member-network-card--${rankClass(rank)}`}
    >
      <div className="member-network-card__top">
        <span className="record-avatar">{initials(member.full_name)}</span>
        <div className="member-network-card__identity">
          <strong>{member.full_name || "Network member"}</strong>
          <small>{member.member_code || "Membership ID not available"}</small>
          <span className={`network-rank network-rank--${rankClass(rank)}`}>
            <MineralSymbol rank={rank} />
            {rankLabel(rank)}
          </span>
        </div>
        <span className="member-network-card__generation">
          Generation {generation}
        </span>
      </div>
      <div className="member-network-card__stats">
        <span>
          <small>
            {view === "client" ? "Approved clients" : "Client count"}
          </small>
          <strong>{member.client_count ?? 0}</strong>
        </span>
        <span>
          <small>Direct members</small>
          <strong>{children.length}</strong>
        </span>
        <span>
          <small>Status</small>
          <strong className="member-network-card__status">
            {member.status || "active"}
          </strong>
        </span>
      </div>
      {children.length > 0 && (
        <div className="member-network-card__children">
          <div className="member-network-card__children-label">
            <ChevronRight size={15} /> Generation {generation + 1} network
          </div>
          <div className="member-network-card__child-grid">
            {children.map((child) => (
              <div key={child.id || child.member_code}>
                {networkMemberCard(child, generation + 1, view)}
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

function MemberNetworkView({ data }) {
  const [view, setView] = useState("client");
  const summary = data?.summary || {};
  const directMembers = Array.isArray(data?.direct_members)
    ? data.direct_members
    : [];
  const summaryItems = [
    ["Direct members", summary.approved_members ?? directMembers.length],
    ["Network clients", summary.network_clients ?? 0],
    ["Second generation", summary.second_generation_members ?? 0],
    ["Third generation", summary.third_generation_members ?? 0],
  ];
  return (
    <div className="member-network-page">
      <section className="member-network-summary">
        {summaryItems.map(([label, value]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>
      <section className="member-network-panel">
        <div className="member-network-panel__heading">
          <div>
            <span className="member-network-panel__icon">
              <NetworkIcon size={20} />
            </span>
            <div>
              <h2>
                {view === "client"
                  ? "Client qualification network"
                  : "Member commission network"}
              </h2>
              <p>
                {view === "client"
                  ? "Client counts remain visible for rank KPI tracking."
                  : "Follow approved member branches through the final configured generation."}
              </p>
            </div>
          </div>
          <div
            className="member-network-tabs"
            role="tablist"
            aria-label="Network type"
          >
            <button
              type="button"
              className={view === "client" ? "is-active" : ""}
              onClick={() => setView("client")}
            >
              Client network
            </button>
            <button
              type="button"
              className={view === "member" ? "is-active" : ""}
              onClick={() => setView("member")}
            >
              Member network
            </button>
          </div>
        </div>
        <div className="member-network-key">
          <span>
            <i className="member-network-key__root" />
            You
          </span>
          <span>
            <i className="member-network-key__line" />
            Generation 1 direct members
          </span>
          <span>
            <i className="member-network-key__line member-network-key__line--muted" />
            Generation 2–3 associated members
          </span>
        </div>
        <div
          className="member-network-tree-scroll"
          tabIndex="0"
          aria-label="Horizontally scrollable member network tree"
        >
          <div className="member-network-tree">
            <div className="member-network-root">
              <span className="record-avatar">You</span>
              <strong>Your account</strong>
              <small>
                {view === "client"
                  ? `${summary.approved_clients ?? 0} approved clients`
                  : `${
                      summary.approved_members ?? directMembers.length
                    } direct members`}
              </small>
            </div>
            <div className="member-network-connector" aria-hidden="true" />
            <div className="member-network-generations">
              {directMembers.length ? (
                directMembers.map((member) => (
                  <div key={member.id || member.member_code}>
                    {networkMemberCard(member, 1, view)}
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <UsersRound size={24} />
                  <strong>No approved network members yet</strong>
                  <p>
                    Your direct member network will appear here after
                    registrations are approved.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="member-network-note">
          <ShieldCheck size={17} />
          <span>
            Only approved members are shown. Client names are protected; client
            totals are displayed for KPI and network attribution.
          </span>
        </div>
      </section>
    </div>
  );
}

function MemberProgressView({ data }) {
  const progress = data?.data || data || {};
  const current = progress.current == null ? null : Number(progress.current);
  const target = progress.target == null ? null : Number(progress.target);
  const percentage =
    current != null && target > 0
      ? Math.min(100, Math.max(0, Math.round((current / target) * 100)))
      : null;
  const rank = progress.current_rank || "Entry Level";
  return (
    <section className="member-progress-page">
      <div className="member-progress-hero">
        <div>
          <span className="member-progress-hero__eyebrow">
            <MineralSymbol rank={rank} /> CURRENT RANK
          </span>
          <h2>{rankLabel(rank)}</h2>
          <p>
            {progress.next_rank
              ? `Promotion KPI tracking toward ${rankLabel(
                  progress.next_rank
                )}.`
              : "Your current rank is the highest configured position."}
          </p>
        </div>
        <strong>{percentage == null ? "—" : `${percentage}%`}</strong>
      </div>
      <section
        className={`member-progress-card ${
          percentage == null ? "is-reference-only" : ""
        }`}
      >
        <div className="member-progress-card__top">
          <div>
            <span>KPI promotion progress</span>
            <strong>
              {progress.next_rank
                ? `Progress to ${rankLabel(progress.next_rank)}`
                : "Rank standing"}
            </strong>
          </div>
          {current != null && target != null && (
            <b>
              {current} / {target}
            </b>
          )}
        </div>
        <div className="member-progress-track">
          <span style={{ width: `${percentage ?? 0}%` }} />
        </div>
        <p>
          {progress.qualification ||
            (percentage == null
              ? "Promotion requirements are maintained by the live Member Portal."
              : `${Math.max(
                  target - current,
                  0
                )} more KPI units to reach the next rank.`)}
        </p>
      </section>
    </section>
  );
}

function MemberRecordList({ data, type }) {
  const rows = recordsOf(data);
  const memberList = type === "members";
  return (
    <section className="member-record-list">
      {rows.length === 0 ? (
        <div className="empty-state">
          <UsersRound size={24} />
          <strong>No {memberList ? "member" : "client"} records yet</strong>
          <p>Approved records assigned to your account will appear here.</p>
        </div>
      ) : (
        rows.map((record) => (
          <article
            className="member-record-card"
            key={record.id || record.client_code || record.member_code}
          >
            <span className="record-avatar">
              {initials(record.full_name || record.name)}
            </span>
            <div>
              <strong>
                {record.full_name || record.name || "Network record"}
              </strong>
              <small>
                {memberList
                  ? record.member_code ||
                    record.registration_code ||
                    "Membership ID pending"
                  : record.client_code || "Client ID pending"}
              </small>
              <small>
                {record.email ||
                  record.primary_phone ||
                  record.phone ||
                  "Contact not recorded"}
              </small>
            </div>
            <span
              className={`network-rank network-rank--${rankClass(
                record.current_rank || record.rank
              )}`}
            >
              {rankLabel(
                record.current_rank || record.rank || record.status || "Active"
              )}
            </span>
          </article>
        ))
      )}
    </section>
  );
}

function PromotionList({ data }) {
  const rows = recordsOf(data);
  return (
    <section className="member-record-list">
      {rows.length === 0 ? (
        <div className="empty-state">
          <TrendingUp size={24} />
          <strong>No promotion records yet</strong>
          <p>Official campaigns and rank promotion records will appear here.</p>
        </div>
      ) : (
        rows.map((record, index) => (
          <article className="member-record-card" key={record.id || index}>
            <span className="record-avatar">
              {initials(record.member_name || record.name)}
            </span>
            <div>
              <strong>
                {record.member_name || record.name || "Promotion record"}
              </strong>
              <small>
                {rankLabel(record.previous_rank)} →{" "}
                {rankLabel(record.new_rank || record.rank)}
              </small>
              <small>
                {record.reason ||
                  record.qualification ||
                  "Qualification criteria recorded by Zoe Soma."}
              </small>
            </div>
            <span className="network-rank network-rank--zoelite-agent">
              {record.status || "Official"}
            </span>
          </article>
        ))
      )}
    </section>
  );
}

const earningLabel = (type = "") =>
  ({
    direct: "Direct member-registration commission",
    first_generation: "First-generation member commission",
    second_generation: "Second-generation member commission",
    third_generation: "Third-generation member commission",
    legacy_client_direct: "Historical direct client earning",
    legacy_client_first_generation:
      "Historical first-generation client earning",
    legacy_client_second_generation:
      "Historical second-generation client earning",
    legacy_client_third_generation:
      "Historical third-generation client earning",
    direct_annual_client: "Direct annual-client bonus",
    first_generation_annual_client: "First-generation annual-client bonus",
    second_generation_annual_client: "Second-generation annual-client bonus",
  }[type] || rankLabel(type));

function MemberEarningsView({ data }) {
  const [filter, setFilter] = useState("all");
  const summary = data?.summary || {};
  const allRecords = Array.isArray(data?.records) ? data.records : [];
  const records = allRecords.filter((record) => {
    if (filter === "all") return true;
    if (filter === "promotion") return record.source === "promotion";
    if (filter === "legacy_client")
      return record.source === "legacy_client_registration";
    if (filter === "unpaid")
      return ["unpaid", "pending"].includes(record.payment_status);
    if (filter === "paid") return record.payment_status === "paid";
    return record.earning_type === filter;
  });
  const byType = summary.by_type || {};
  const cards = [
    ["Total earnings", summary.total_earned],
    ["Direct earnings", byType.direct],
    ["First generation", byType.first_generation],
    ["Second generation", byType.second_generation],
    ["Third generation", byType.third_generation],
    ["Promotion rewards", summary.by_category?.promotion],
    ["Awaiting payment", summary.unpaid, "earning-mobile-summary--unpaid"],
    ["Paid", summary.paid, "earning-mobile-summary--paid"],
  ];
  return (
    <div className="member-earnings-page">
      <section className="earning-mobile-summary">
        {cards.map(([label, amount, tone]) => (
          <article className={tone || ""} key={label}>
            <span>{label}</span>
            <strong>USD {Number(amount || 0).toFixed(2)}</strong>
            <small>
              {label === "Awaiting payment"
                ? "Recorded and awaiting payout"
                : label === "Paid"
                ? "Payment confirmed by administration"
                : "Live member ledger"}
            </small>
          </article>
        ))}
      </section>
      <section className="earning-mobile-panel">
        <div className="member-earnings-heading">
          <div>
            <p className="eyebrow">LIVE EARNING LEDGER</p>
            <h2>Earning records</h2>
            <p>
              Historical client earnings remain visible for payment. New
              standard earnings come from approved member registrations.
            </p>
          </div>
          <span className="member-earnings-count">
            {records.length} record{records.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="earning-mobile-filters">
          <label>
            <span className="sr-only">Filter earnings</span>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All earnings</option>
              <option value="legacy_client">Historical client earnings</option>
              <option value="direct">Direct earnings</option>
              <option value="first_generation">First generation</option>
              <option value="second_generation">Second generation</option>
              <option value="third_generation">Third generation</option>
              <option value="promotion">Promotion rewards</option>
              <option value="unpaid">Awaiting payment</option>
              <option value="paid">Paid</option>
            </select>
          </label>
        </div>
        {records.length === 0 ? (
          <div className="empty-state">
            <WalletCards size={24} />
            <strong>
              {allRecords.length ? "No matching earnings" : "No earnings yet"}
            </strong>
            <p>
              {allRecords.length
                ? "Choose another filter to view available records."
                : "Recorded commissions will appear here after eligible activity is approved."}
            </p>
          </div>
        ) : (
          <div className="member-earning-records">
            {records.map((record) => {
              const isMember = record.source === "member_registration";
              const name = isMember ? record.member_name : record.client_name;
              const code = isMember ? record.member_code : record.client_code;
              const status = record.payment_status || "pending";
              return (
                <article key={record.id} className="member-earning-record">
                  <div>
                    <strong>
                      {name ||
                        (record.source === "promotion"
                          ? record.promotion_name || "Promotion reward"
                          : "Recorded earning")}
                    </strong>
                    <small>{code || "Reference not recorded"}</small>
                    <small>
                      {earningLabel(
                        record.source === "legacy_client_registration"
                          ? `legacy_client_${record.earning_type}`
                          : record.earning_type
                      )}{" "}
                      ·{" "}
                      {record.earned_at
                        ? new Date(record.earned_at).toLocaleDateString()
                        : "Date not recorded"}
                    </small>
                  </div>
                  <div className="member-earning-record__amount">
                    <strong>USD {Number(record.amount || 0).toFixed(2)}</strong>
                    <span
                      className={`earning-status earning-status--${status}`}
                    >
                      {status === "unpaid" ? "Awaiting payment" : status}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function DataPage({ type }) {
  const config = configs[type];
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const endpoint =
    type === "notifications"
      ? user?.role === "client"
        ? "/client-portal/notifications"
        : user?.role === "administrator" || user?.role === "managing_director"
        ? "/admin/notifications"
        : user?.role === "teacher" || user?.role === "student"
        ? user.role === "teacher"
          ? "/teacher/notifications"
          : "/student-portal/notifications"
        : "/member-portal/notifications"
      : type === "projects" && user?.role === "student"
      ? "/student-portal/projects"
      : config.endpoint;
  const load = async () => {
    setError("");
    if (user?.demo && type === "projects") {
      setData([
        {
          project_name: "Piggery learning project",
          package_name: "Student starter package",
          progress_percentage: 42,
          current_stage: "Growing cycle",
          status: "active",
        },
      ]);
      return;
    }
    try {
      if (
        type === "notifications" &&
        (user?.role === "administrator" || user?.role === "managing_director")
      ) {
        const [notifications, memberQueue, clientQueue] = await Promise.all([
          getData(endpoint),
          getData("/admin/member-applications?status=pending&per_page=1000"),
          getData("/admin/clients?status=pending&per_page=1000"),
        ]);
        setData(
          filterApprovalNotifications(notifications, memberQueue, clientQueue)
        );
      } else {
        const notifications = await getData(endpoint);
        setData(
          type === "notifications" && user?.role === "network_user"
            ? filterMemberApprovalNotifications(notifications)
            : notifications
        );
      }
    } catch (e) {
      setError(e.message);
    }
  };
  const dismissNotification = async (notificationId) => {
    if (!notificationId || deletingId) return;
    setDeletingId(notificationId);
    setError("");
    try {
      const prefix =
        user?.role === "administrator" || user?.role === "managing_director"
          ? "/admin/notifications"
          : user?.role === "teacher"
          ? "/teacher/notifications"
          : user?.role === "student"
          ? "/student-portal/notifications"
          : "/member-portal/notifications";
      await deleteData(`${prefix}/${encodeURIComponent(notificationId)}`);
      setData((current) =>
        recordsOf(current).filter(
          (notification) => String(notification.id) !== String(notificationId)
        )
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setDeletingId(null);
    }
  };
  useEffect(() => {
    load();
  }, [endpoint]);
  const notificationRows = type === "notifications" ? recordsOf(data) : [];
  const memberNotifications = user?.role === "network_user";
  return (
    <div className={`page-stack data-page data-page--${type}`}>
      <header className="page-heading">
        <div>
          <p className="eyebrow">{config.eyebrow}</p>
          <h1>{config.title}</h1>
          <p>{config.description}</p>
        </div>
        <button
          className="icon-button icon-button--outlined"
          onClick={load}
          aria-label="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </header>
      {type === "notifications" && user?.role === "client" && user.subscription_restricted && (
        <div className="notice notice--error" role="alert">
          <strong>Subscription access required.</strong> {user.subscription_message || "Please make a renewal payment to restore access to your account."}
        </div>
      )}
      {error && <div className="notice notice--error">{error}</div>}
      {!data && !error ? (
        <LoadingState />
      ) : type === "network" ? (
        <MemberNetworkView data={data} />
      ) : type === "earnings" ? (
        <MemberEarningsView data={data} />
      ) : type === "progress" ? (
        <MemberProgressView data={data} />
      ) : type === "clients" || type === "members" ? (
        <MemberRecordList data={data} type={type} />
      ) : type === "promotions" ? (
        <PromotionList data={data} />
      ) : type === "notifications" ? (
        <section className="notification-list">
          {notificationRows.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2 size={26} />
              <strong>
                {memberNotifications
                  ? "No approval updates yet"
                  : "No pending approval notifications"}
              </strong>
              <p>
                {memberNotifications
                  ? "Approved or rejected registration outcomes will appear here."
                  : "Approval requests disappear here after they are approved or rejected."}
              </p>
            </div>
          ) : (
            notificationRows.map((notification) => {
              const reviewPath =
                notification.type === "client_registration_submitted"
                  ? "/admin-client-registrations"
                  : notification.type === "member_registration_submitted" ||
                    notification.type === "initial_diamond_submitted"
                  ? "/admin-member-applications"
                  : null;
              const outcome = memberNotifications
                ? approvalOutcome(notification)
                : null;
              const notificationTitle =
                notification.title ||
                (outcome === "approved"
                  ? "Registration approved"
                  : outcome === "rejected"
                  ? "Registration rejected"
                  : "Notification");
              return (
                <article className="notification-card" key={notification.id}>
                  <span
                    className={`notification-card__icon ${
                      outcome ? `notification-card__icon--${outcome}` : ""
                    }`}
                  >
                    {outcome === "approved" ? (
                      <CheckCircle2 size={18} />
                    ) : outcome === "rejected" ? (
                      <X size={18} />
                    ) : (
                      <Bell size={18} />
                    )}
                  </span>
                  <div>
                    <strong>{notificationTitle}</strong>
                    <p>
                      {notification.message ||
                        (outcome === "approved"
                          ? "Your registration request was approved."
                          : outcome === "rejected"
                          ? "Your registration request was rejected."
                          : "A new update is available.")}
                    </p>
                    <small>
                      {notification.created_at
                        ? new Date(notification.created_at).toLocaleString()
                        : "Recent update"}
                    </small>
                    {reviewPath && (
                      <Link
                        className="notification-card__action"
                        to={reviewPath}
                      >
                        Review request
                      </Link>
                    )}
                  </div>
                  <button
                    className="notification-card__dismiss"
                    type="button"
                    onClick={() => dismissNotification(notification.id)}
                    disabled={deletingId === notification.id}
                    aria-label="Dismiss notification"
                    title="Dismiss notification"
                  >
                    <X size={17} />
                  </button>
                </article>
              );
            })
          )}
        </section>
      ) : (
        <section className="data-surface">
          <div className="data-surface__title">
            <span>Live backend data</span>
            <small>
              Only information authorized for this account is shown.
            </small>
          </div>
          <pre>{JSON.stringify(data || {}, null, 2)}</pre>
        </section>
      )}
    </div>
  );
}
