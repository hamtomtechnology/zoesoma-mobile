import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Leaf,
  RefreshCw,
  TrendingUp,
  X,
} from "lucide-react";
import { getData } from "../services/api";
import LoadingState from "../components/LoadingState";
import { useAuthStore } from "../store/authStore";
import DataPage from "./DataPage";

const money = (value) =>
  `USD ${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
const date = (value) =>
  value
    ? new Intl.DateTimeFormat(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "Not scheduled";
const readable = (value) =>
  String(value || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

// Older client accounts store projects in client_projects while newer
// assignments use the batch-project tables. Normalize the legacy shape so both
// sources can be shown in the same mobile portfolio.
const normalizeLegacyProject = (project) => ({
  assignment_id: `legacy-${project.id}`,
  source: "legacy",
  legacy_project_id: project.id,
  batch: project.package_name || readable(project.sector) || "Assigned project",
  project: project.sector || "project",
  capital_invested: project.investment_amount,
  expected_profit: project.expected_profit,
  package_name: project.package_name,
  capacity_summary: project.capacity_scale,
  lock_period_days: project.lock_period_days,
  status: project.status,
  started_at: project.start_date,
  expected_end_at: project.expected_maturity_date,
  current_stage: project.current_stage,
  progress_percentage: project.progress_percentage,
});

function countdownParts(endAt, now = Date.now()) {
  if (!endAt) return null;
  const remaining = new Date(endAt).getTime() - now;
  if (!Number.isFinite(remaining)) return null;
  const value = Math.max(0, remaining);
  return {
    complete: remaining <= 0,
    days: Math.floor(value / 86400000),
    hours: Math.floor((value % 86400000) / 3600000),
    minutes: Math.floor((value % 3600000) / 60000),
    seconds: Math.floor((value % 60000) / 1000),
    milliseconds: Math.floor(value % 1000),
  };
}

function ProjectCountdown({ endAt }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 50);
    return () => window.clearInterval(timer);
  }, []);
  const timer = countdownParts(endAt, now);
  if (!timer) return <span className="client-project-countdown">Timeline not set</span>;
  const units = [[timer.days, "Days", 2], [timer.hours, "Hours", 2], [timer.minutes, "Minutes", 2], [timer.seconds, "Seconds", 2], [timer.milliseconds, "Milliseconds", 3]];
  return <div className={`client-project-countdown ${timer.complete ? "is-completed" : ""}`}><div className="client-countdown-values">{units.map(([value, unit, length]) => <span key={unit}><b>{String(value).padStart(length, "0")}</b><small>{unit}</small></span>)}</div>{timer.complete && <em>Cycle completed</em>}</div>;
}

function ProjectDetail({ project, onClose }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const endpoint = project.source === "legacy"
      ? `/client-portal/projects/${encodeURIComponent(project.legacy_project_id)}`
      : `/client-portal/batch-projects/${encodeURIComponent(project.assignment_id)}`;
    getData(endpoint)
      .then((result) => active && setData(result))
      .catch((requestError) => active && setError(requestError.message));
    return () => {
      active = false;
    };
  }, [project.assignment_id]);
  const detail = data?.project
    ? (project.source === "legacy" ? normalizeLegacyProject(data.project) : data.project)
    : project;
  const updates = Array.isArray(data?.updates) ? data.updates : [];
  return (
    <div className="client-project-detail-overlay" role="dialog" aria-modal="true">
      <section className="client-project-detail-modal">
        <header>
          <div>
            <span className="eyebrow">PROJECT DETAILS</span>
            <h2>{readable(detail.project || "Project")}</h2>
            <p>{detail.batch || "Assigned investment project"}</p>
          </div>
          <button type="button" className="icon-button icon-button--outlined" onClick={onClose} aria-label="Close project details">
            <X size={18} />
          </button>
        </header>
        {error && <div className="notice notice--error">{error}</div>}
        <div className="client-project-detail-body">
          <div className="client-project-detail-metrics">
            <article><CircleDollarSign size={18} /><small>Capital invested</small><strong>{money(detail.capital_invested)}</strong></article>
            <article><TrendingUp size={18} /><small>Expected profit / cycle</small><strong>{detail.expected_profit == null ? "To be confirmed" : money(detail.expected_profit)}</strong></article>
            <article><CalendarDays size={18} /><small>Expected completion</small><strong>{date(detail.expected_end_at)}</strong><ProjectCountdown endAt={detail.expected_end_at} /></article>
            <article><Clock3 size={18} /><small>Current stage</small><strong>{detail.current_stage || "Awaiting project start"}</strong></article>
          </div>
          <div className="client-project-detail-progress">
            <div><span>Production cycle progress</span><strong>{Number(detail.progress_percentage || 0)}%</strong></div>
            <div className="client-project-progress"><span style={{ width: `${Math.min(100, Number(detail.progress_percentage || 0))}%` }} /></div>
            <div className="client-project-detail-caption"><small>Started {date(detail.started_at)} · End date {date(detail.expected_end_at)}</small><ProjectCountdown endAt={detail.expected_end_at} /></div>
          </div>
          <section className="client-project-timeline">
            <div className="client-project-section-heading"><div><span className="eyebrow">VERIFIED UPDATES</span><h3>Project history</h3></div><span>{updates.length} update{updates.length === 1 ? "" : "s"}</span></div>
            {updates.length ? updates.map((update, index) => (
              <article key={update.id || `${update.update_date}-${index}`}>
                <span className="client-project-timeline-dot">{index + 1}</span>
                <div><small>{date(update.update_date)}</small><strong>{update.title || "Project update"}</strong><p>{update.description || "Verified project progress update."}</p></div>
              </article>
            )) : <p className="empty-copy">Verified Project Manager updates will appear here as the cycle progresses.</p>}
          </section>
        </div>
      </section>
    </div>
  );
}

function ClientProjectsContent() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const load = useCallback(async () => {
    setError("");
    try {
      const [batchResult, legacyResult] = await Promise.allSettled([
        getData("/client-portal/batch-project-dashboard"),
        getData("/client-portal/dashboard"),
      ]);
      const batch = batchResult.status === "fulfilled" ? batchResult.value : null;
      const legacy = legacyResult.status === "fulfilled" ? legacyResult.value : null;
      if (!batch && !legacy) {
        throw batchResult.reason || legacyResult.reason || new Error("Unable to load your projects.");
      }

      const batchProjects = Array.isArray(batch?.projects) ? batch.projects : [];
      const legacyProjects = Array.isArray(legacy?.projects)
        ? legacy.projects.map(normalizeLegacyProject)
        : [];
      const batchKeys = new Set(batchProjects.map((item) =>
        `${String(item.project || "").toLowerCase()}|${String(item.batch || "").toLowerCase()}`
      ));
      const projects = [
        ...batchProjects,
        ...legacyProjects.filter((item) => !batchKeys.has(
          `${String(item.project || "").toLowerCase()}|${String(item.batch || "").toLowerCase()}`
        )),
      ];
      const totalCapital = projects.reduce(
        (total, item) => total + Number(item.capital_invested || 0),
        0
      );
      const activeProjects = projects.filter((item) =>
        String(item.status || "").toLowerCase() === "active"
      ).length;
      const completedProjects = projects.filter((item) =>
        ["completed", "matured"].includes(String(item.status || "").toLowerCase())
      ).length;
      setData({
        ...(batch || {}),
        client: batch?.client || (legacy?.client ? {
          name: legacy.client.full_name,
          reference_code: legacy.client.client_code,
        } : {}),
        projects,
        active_projects: activeProjects,
        total_capital_invested: totalCapital,
        completed_projects: completedProjects,
      });
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  if (!data && !error) return <LoadingState label="Loading your projects" />;
  const projects = Array.isArray(data?.projects) ? data.projects : [];
  const client = data?.client || {};
  return (
    <section className="page-stack client-projects-mobile">
      <header className="client-projects-hero">
        <div>
          <span className="eyebrow">INVESTMENT PORTFOLIO</span>
          <h1>My projects</h1>
          <p>Track every assigned project, production cycle, expected profit and completion date in one place.</p>
          {client.reference_code && <span className="client-project-reference">Client reference · {client.reference_code}</span>}
        </div>
        <button type="button" className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh projects"><RefreshCw size={18} /></button>
      </header>
      {error && <div className="notice notice--error">{error}</div>}
      <section className="client-projects-summary">
        <article><span className="client-project-summary-icon"><Leaf size={18} /></span><div><small>Active projects</small><strong>{Number(data?.active_projects || 0)}</strong><span>Currently in progress</span></div></article>
        <article><span className="client-project-summary-icon client-project-summary-icon--gold"><CircleDollarSign size={18} /></span><div><small>Total capital invested</small><strong>{money(data?.total_capital_invested)}</strong><span>Across your portfolio</span></div></article>
        <article><span className="client-project-summary-icon client-project-summary-icon--green"><TrendingUp size={18} /></span><div><small>Completed projects</small><strong>{Number(data?.completed_projects || 0)}</strong><span>Finished cycles</span></div></article>
      </section>
      <div className="client-project-section-heading client-projects-list-heading"><div><span className="eyebrow">LIVE PORTFOLIO</span><h2>Assigned projects</h2><p>Financial terms remain tied to the original assignment.</p></div><span>{projects.length} project{projects.length === 1 ? "" : "s"}</span></div>
      <section className="client-project-list">
        {projects.length ? projects.map((project) => {
          const progress = Math.min(100, Math.max(0, Number(project.progress_percentage || 0)));
          return <article className="client-project-card" key={project.assignment_id || `${project.batch}-${project.project}`}>
            <div className="client-project-card-top"><span className="client-project-sector"><Leaf size={16} /> {readable(project.project || "Project")}</span><span className={`client-project-status client-project-status--${String(project.status || "active").toLowerCase()}`}>{readable(project.status || "active")}</span></div>
            <h3>{project.batch || "Assigned project"}</h3><p className="client-project-cycle">{project.current_stage || "Awaiting project start"}</p>
            <div className="client-project-card-metrics"><div><small>Capital invested</small><strong>{money(project.capital_invested)}</strong></div><div><small>Expected profit</small><strong>{project.expected_profit == null ? "To be confirmed" : money(project.expected_profit)}</strong></div><div><small>Expected end</small><strong>{date(project.expected_end_at)}</strong></div></div><ProjectCountdown endAt={project.expected_end_at} />
            <div className="client-project-progress-row"><div><small>Cycle progress</small><strong>{progress}%</strong></div><div className="client-project-progress"><span style={{ width: `${progress}%` }} /></div></div>
            <button type="button" className="client-project-details-button" onClick={() => setSelected(project)}>View project details <ChevronRight size={17} /></button>
          </article>;
        }) : <div className="client-project-empty"><Leaf size={24} /><h3>No projects assigned yet</h3><p>Your approved projects will appear here once they are assigned by management.</p></div>}
      </section>
      {selected && <ProjectDetail project={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}

export default function ClientProjectsPage() {
  const { user } = useAuthStore();
  if (user?.role !== "client") return <DataPage type="projects" />;
  return <ClientProjectsContent />;
}
