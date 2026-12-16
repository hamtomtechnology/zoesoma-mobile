import { useEffect, useMemo, useState } from "react";
import {
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  GraduationCap,
  PiggyBank,
  RefreshCw,
  Sprout,
  WalletCards,
} from "lucide-react";
import LoadingState from "../components/LoadingState";
import { getData, patchData } from "../services/api";
import { useAuthStore } from "../store/authStore";

const DEMO_DATA = {
  student: {
    student_id: "ZSC-STUDENT-DEMO",
    full_name: "Amara Moyo",
    student_level: "Form 2",
    institution: "Zoe Soma Learning Centre",
    academic_year: "2026",
    status: "active",
    tuition_payment_schedule: "Termly",
  },
  projects: [
    {
      assignment_id: "demo-project",
      project: "piggery",
      batch: "Learning project cycle 2026",
      package_name: "Piggery learning project",
      capacity_summary: "2 production units",
      capital_invested: "900.00",
      expected_profit: "2800.00",
      confirmed_profit: "0.00",
      progress_percentage: 42,
      status: "active",
      expected_end_at: "2027-02-28",
    },
  ],
  summary: {
    projected_profit: "2800.00",
    confirmed_profit: "0.00",
    tuition: {
      annual_fee: "1000.00",
      allocated: "600.00",
      paid: "400.00",
      awaiting_payment: "200.00",
      additional_required: "400.00",
      funding_progress: 60,
      payment_progress: 40,
      currency: "USD",
      schedule: "Termly",
    },
  },
};

const sectionCopy = {
  projects: {
    eyebrow: "STUDENT CORNER",
    title: "My projects",
    description: "Follow the agricultural projects connected to your Student ID.",
    icon: Sprout,
  },
  cycles: {
    eyebrow: "PRODUCTION TRACKER",
    title: "Project cycles",
    description: "See each production period, current stage and expected completion.",
    icon: CalendarClock,
  },
  finance: {
    eyebrow: "PROFIT & TUITION",
    title: "Profit allocation",
    description: "Track projected profit separately from confirmed tuition funding.",
    icon: WalletCards,
  },
  tuition: {
    eyebrow: "TUITION RECORDS",
    title: "Tuition & payments",
    description: "Review your current academic-year funding and verified payment history.",
    icon: PiggyBank,
  },
  academic: {
    eyebrow: "LEARNING JOURNEY",
    title: "Academic records",
    description: "Your school, level, academic year and authorised guardian details.",
    icon: BookOpenCheck,
  },
};

const number = (value) => Number(value || 0);
const money = (value, currency = "USD") =>
  `${currency} ${number(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
const percent = (value) => Math.min(100, Math.max(0, number(value)));
const date = (value) => {
  if (!value) return "Not recorded";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? String(value)
    : parsed.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
const recordsOf = (value) =>
  Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];

function ProgressBar({ value, tone = "teal" }) {
  return (
    <div className={`student-records-progress student-records-progress--${tone}`}>
      <span style={{ width: `${percent(value)}%` }} />
    </div>
  );
}

function ProjectCard({ project, cycle = false }) {
  const progress = percent(project.progress_percentage);
  const currency = project.currency || "USD";
  return (
    <article className="student-records-project-card">
      <div className="student-records-project-card__top">
        <span className="student-records-icon student-records-icon--green">
          <Sprout size={19} />
        </span>
        <div>
          <span className="eyebrow">{project.project || "Agricultural project"}</span>
          <h3>{project.package_name || project.batch || "Active project"}</h3>
          <p>{project.batch || project.capacity_summary || "Project details are being prepared."}</p>
        </div>
        <span className={`student-records-status student-records-status--${project.status || "active"}`}>
          {project.status || "active"}
        </span>
      </div>
      <div className="student-records-project-card__metrics">
        <span>
          <small>INVESTED CAPITAL</small>
          <strong>{money(project.capital_invested, currency)}</strong>
        </span>
        <span>
          <small>EXPECTED PROFIT</small>
          <strong>{money(project.expected_profit, currency)}</strong>
        </span>
        <span>
          <small>EXPECTED END DATE</small>
          <strong>{date(project.expected_end_at)}</strong>
        </span>
      </div>
      <div className="student-records-project-card__progress">
        <div>
          <small>{cycle ? "CURRENT CYCLE PROGRESS" : "PROJECT PROGRESS"}</small>
          <strong>{progress}%</strong>
        </div>
        <ProgressBar value={progress} tone="gold" />
      </div>
    </article>
  );
}

function TuitionPanel({ tuition, title = "Tuition funding position" }) {
  const currency = tuition.currency || "USD";
  const metrics = [
    ["Annual tuition", tuition.annual_fee],
    ["Allocated funds", tuition.allocated],
    ["Paid to school", tuition.paid],
    ["Awaiting payment", tuition.awaiting_payment],
  ];
  return (
    <section className="student-records-panel">
      <div className="student-records-panel__heading">
        <div>
          <span className="eyebrow">{tuition.academic_year || "CURRENT YEAR"}</span>
          <h2>{title}</h2>
        </div>
        <span className="student-records-badge">{tuition.schedule || "Schedule pending"}</span>
      </div>
      <div className="student-records-metrics">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{money(value, currency)}</strong>
          </div>
        ))}
      </div>
      <div className="student-records-progress-grid">
        <div>
          <div><span>Funding progress</span><strong>{percent(tuition.funding_progress)}%</strong></div>
          <ProgressBar value={tuition.funding_progress} />
        </div>
        <div>
          <div><span>Payment progress</span><strong>{percent(tuition.payment_progress)}%</strong></div>
          <ProgressBar value={tuition.payment_progress} tone="gold" />
        </div>
      </div>
      <p className="student-records-note">
        {number(tuition.additional_required) > 0
          ? `${money(tuition.additional_required, currency)} additional funding is required.`
          : "The current tuition requirement is fully funded."}
      </p>
    </section>
  );
}

export default function StudentRecordsPage({ section = "projects" }) {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editingEducation, setEditingEducation] = useState(false);
  const [savingEducation, setSavingEducation] = useState(false);
  const copy = sectionCopy[section] || sectionCopy.projects;
  const Icon = copy.icon;

  const load = async () => {
    setError("");
    if (user?.demo && user?.role === "student") {
      setData(DEMO_DATA);
      return;
    }
    try {
      setData(await getData("/student-portal/dashboard"));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const saveEducation = async (event) => {
    event.preventDefault();
    setSavingEducation(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form.entries());
    try {
      if (user?.demo) {
        setData((current) => ({ ...current, student: { ...current.student, ...values } }));
      } else {
        const response = await patchData("/student-portal/profile", values);
        setData((current) => ({ ...current, student: response?.student || response?.data?.student || current.student }));
      }
      setEditingEducation(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingEducation(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id, user?.demo]);

  const profile = data?.student || {};
  const projects = recordsOf(data?.projects);
  const tuition = data?.summary?.tuition || {};
  const guardians = profile.guardians || {};
  const projectedProfit = data?.summary?.projected_profit;
  const confirmedProfit = data?.summary?.confirmed_profit;
  const emptyMessage = useMemo(() => {
    if (section === "tuition") return "No verified tuition payments yet";
    if (section === "academic") return "Academic records are not available yet";
    return "No approved projects yet";
  }, [section]);

  if (!data && !error) return <LoadingState />;

  return (
    <div className={`page-stack student-records-page student-records-page--${section}`}>
      <header className="page-heading student-records-heading">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.description}</p>
        </div>
        <button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh student records">
          <RefreshCw size={18} />
        </button>
      </header>
      {user?.demo && <div className="notice notice--info">Student preview mode — sample data only.</div>}
      {error && <div className="notice notice--error">{error}</div>}
      <section className="student-records-identity">
        <span className="student-records-icon student-records-icon--blue"><Icon size={21} /></span>
        <div>
          <strong>{profile.full_name || user?.name || "Student account"}</strong>
          <small>{profile.student_id || "Student ID pending"} · {profile.institution || "Institution not recorded"}</small>
        </div>
      </section>

      {section === "projects" && (
        <section className="student-records-list">
          {projects.length ? projects.map((project) => <ProjectCard key={project.assignment_id || project.id} project={project} />) : <div className="empty-state"><Sprout size={24} /><strong>{emptyMessage}</strong><p>Approved agricultural projects will appear here.</p></div>}
        </section>
      )}

      {section === "cycles" && (
        <section className="student-records-list">
          {projects.length ? projects.map((project) => <ProjectCard key={project.assignment_id || project.id} project={project} cycle />) : <div className="empty-state"><CalendarClock size={24} /><strong>{emptyMessage}</strong><p>Production periods will appear after a project is approved.</p></div>}
        </section>
      )}

      {section === "finance" && (
        <>
          <section className="student-records-profit-grid">
            <article><span className="student-records-icon student-records-icon--green"><Sprout size={19} /></span><small>PROJECTED PROFIT</small><strong>{money(projectedProfit)}</strong><p>Expected profit from active project cycles.</p></article>
            <article><span className="student-records-icon student-records-icon--gold"><CheckCircle2 size={19} /></span><small>CONFIRMED PROFIT</small><strong>{money(confirmedProfit)}</strong><p>Only management-confirmed profit is available for allocation.</p></article>
          </section>
          <TuitionPanel tuition={tuition} title="Profit-to-tuition position" />
        </>
      )}

      {section === "tuition" && (
        <>
          <TuitionPanel tuition={tuition} title="Tuition overview" />
          <section className="student-records-panel student-records-empty-panel"><PiggyBank size={25} /><div><h2>Payment history</h2><p>{emptyMessage}. Verified school payments and receipts will be listed here when management records them.</p></div></section>
        </>
      )}

      {section === "academic" && (
        <>
          <section className="student-records-detail-grid">
            {[["Institution", profile.institution], ["Academic year", profile.academic_year], ["Current level", profile.student_level], ["Account status", profile.status || "active"]].map(([label, value]) => <article key={label}><small>{label}</small><strong>{value || "Not recorded"}</strong></article>)}
          </section>
          <section className="student-records-panel student-education-edit-panel">
            <div className="student-records-panel__heading"><div><span className="eyebrow">EDUCATION DETAILS</span><h2>Institution and tuition</h2><p>Keep these details current so management can allocate education support correctly.</p></div><button className="secondary-button" type="button" onClick={() => setEditingEducation((current) => !current)}>{editingEducation ? "Cancel" : "Edit details"}</button></div>
            {editingEducation && <form className="student-education-form" onSubmit={saveEducation}><label>Institution name<input name="institution" defaultValue={profile.institution || ""} required /></label><div className="teacher-form-grid"><label>Annual tuition fee<input name="annual_tuition_fee" type="number" min="0" step="0.01" defaultValue={profile.annual_tuition_fee || ""} required /></label><label>Currency<select name="tuition_currency" defaultValue={profile.tuition_currency || "USD"}><option>USD</option><option>ZWL</option><option>ZAR</option><option>TZS</option><option>BWP</option><option>Other</option></select></label></div><div className="teacher-form-grid"><label>Academic year<input name="academic_year" defaultValue={profile.academic_year || ""} /></label><label>Payment schedule<select name="tuition_payment_schedule" defaultValue={profile.tuition_payment_schedule || "Termly"}><option>Termly</option><option>Monthly</option><option>Annually</option><option>Other</option></select></label></div><button className="primary-button" type="submit" disabled={savingEducation}>{savingEducation ? "Saving..." : "Save education details"}</button></form>}
          </section>
          <section className="student-records-panel student-records-guardian-panel"><div className="student-records-panel__heading"><div><span className="eyebrow">AUTHORISED CONTACTS</span><h2>Guardian records</h2></div><GraduationCap size={22} /></div><div className="student-records-guardian-grid">{[["Primary sponsor", guardians.primary], ["Alternate guardian", guardians.alternate]].map(([label, guardian]) => <article key={label}><small>{label}</small><strong>{guardian?.name || "Not recorded"}</strong><span>{guardian?.relationship || "Relationship not recorded"}{guardian?.phone ? ` · ${guardian.phone}` : ""}</span></article>)}</div></section>
        </>
      )}
    </div>
  );
}
