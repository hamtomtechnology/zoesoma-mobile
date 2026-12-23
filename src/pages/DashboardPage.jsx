import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  Layers3,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sprout,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getData } from "../services/api";
import LoadingState from "../components/LoadingState";
import MineralSymbol from "../components/MineralSymbol";
import { useAuthStore } from "../store/authStore";

const roleLabel = (role) =>
  ({
    network_user: "Member",
    client: "Client",
    student: "Student",
    project_manager: "Project Manager",
    shop_operator: "Shop operator",
    franchise_manager: "Franchise manager",
    administrator: "Administrator",
    managing_director: "Managing Director",
  }[role] || "Zoesoma user");
const rankClass = (rank = "") =>
  String(rank)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "entry-level";
const progressPercent = (progress) =>
  progress?.current != null && progress?.target
    ? Math.min(
        100,
        Math.max(
          0,
          Math.round((Number(progress.current) / Number(progress.target)) * 100)
        )
      )
    : null;

const DEMO_STUDENT_DATA = {
  student: {
    student_id: "ZSC-STUDENT-DEMO",
    full_name: "Amara Moyo",
    student_level: "Form 2",
    institution: "Zoe Soma Learning Centre",
    academic_year: "2026",
    status: "active",
  },
  projects: [
    {
      package_name: "Piggery learning project",
      capacity_summary: "2 production units",
      progress_percentage: 42,
      current_stage: "Growing cycle",
      expected_profit: "2800.00",
    },
  ],
  summary: {
    tuition: {
      academic_year: "2026",
      annual_fee: 1000,
      allocated: 600,
      paid: 400,
      awaiting_payment: 200,
      additional_required: 400,
      funding_progress: 60,
      payment_progress: 40,
      currency: "USD",
      schedule: "Termly",
    },
  },
};

function Stat({ icon: Icon, label, value, tone = "" }) {
  return (
    <div className={`stat-card ${tone}`}>
      <span className="stat-icon">
        <Icon size={19} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value ?? "—"}</strong>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const isStudent = user.role === "student";
  const isClient = user.role === "client";
  const isAdmin =
    user.role === "administrator" || user.role === "managing_director";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = async () => {
    setError("");
    if (user.demo && user.role === "student") {
      setData(DEMO_STUDENT_DATA);
      return;
    }
    try {
      const endpoint =
        user.role === "network_user"
          ? "/member-portal/earnings"
          : user.role === "student"
          ? "/student-portal/dashboard"
          : user.role === "administrator" || user.role === "managing_director"
          ? "/admin/dashboard"
          : user.role === "shop_operator" || user.role === "franchise_manager"
          ? "/shop/context"
          : "/user";
      if (user.role === "network_user") {
        const [earnings, progress, network] = await Promise.all([
          getData("/member-portal/earnings"),
          getData("/member-portal/rank-progress"),
          getData("/member-portal/network"),
        ]);
        setData({ earnings, progress, network });
      } else if (user.role === "client") {
        // Client dashboard cards use the same batch assignments and
        // subscription records as the Projects and Receipts sections.
        // Keep the legacy dashboard response as a source for financial
        // history while letting the batch endpoint remain the project source
        // of truth.
        const results = await Promise.allSettled([
          getData("/client-portal/dashboard"),
          getData("/client-portal/batch-project-dashboard"),
          getData("/client-portal/subscription"),
        ]);
        const dashboard = results[0].status === "fulfilled" ? results[0].value : {};
        const batch = results[1].status === "fulfilled" ? results[1].value : {};
        const subscription = results[2].status === "fulfilled" ? results[2].value?.subscription || {} : {};
        if (!dashboard.client && !batch.client) throw new Error("Your client records could not be loaded.");
        const legacySummary = dashboard.summary || {};
        const projects = Array.isArray(batch.projects) ? batch.projects : (Array.isArray(dashboard.projects) ? dashboard.projects : []);
        setData({
          ...dashboard,
          client: dashboard.client || batch.client,
          projects,
          subscription,
          summary: {
            ...legacySummary,
            active_project_count: batch.active_projects ?? legacySummary.active_project_count ?? projects.length,
            project_count: projects.length || legacySummary.project_count || 0,
            total_capital_invested: batch.total_capital_invested ?? legacySummary.total_amount_invested ?? legacySummary.total_capital_invested ?? 0,
            completed_projects: batch.completed_projects ?? legacySummary.completed_projects ?? 0,
          },
        });
      } else setData(await getData(endpoint));
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => {
    load();
  }, [user.role]);
  const memberData = user.role === "network_user" ? data?.earnings : null;
  const summary = memberData?.summary || data?.summary || data || {};
  const memberProgress = user.role === "network_user" ? data?.progress : null;
  const memberNetwork =
    user.role === "network_user" ? data?.network?.summary : null;
  const memberProgressValue = progressPercent(memberProgress);
  const memberRank = memberProgress?.current_rank || user.rank || "Entry Level";
  const hasMemberProgress = memberProgressValue != null;
  const isHighestRank = rankClass(memberRank) === "diamond-manager";
  const visibleProgressValue = hasMemberProgress
    ? memberProgressValue
    : isHighestRank
    ? 100
    : 0;
  if (!data && !error) return <LoadingState />;
  const studentProfile = data?.student || {};
  const studentId =
    studentProfile.student_id || studentProfile.client_code || "";
  const studentProject = data?.projects?.[0];
  const studentProjectProgress = Math.min(
    100,
    Math.max(0, Number(studentProject?.progress_percentage || 0))
  );
  const studentTuition = data?.summary?.tuition || {};
  const clientProfile = data?.client || data?.profile || {};
  const clientProjects = Array.isArray(data?.projects) ? data.projects : [];
  const clientSubscription = data?.subscription || {};
  const clientProjectCount = data?.summary?.active_project_count ?? clientProjects.length;
  const clientCapital = data?.summary?.total_capital_invested ?? data?.summary?.total_amount_invested ?? data?.summary?.capital_invested ?? 0;
  const hasTuitionPlan = Number(studentTuition.annual_fee || 0) > 0;
  const money = (value, currency = studentTuition.currency || "USD") =>
    `${currency} ${Number(value || 0).toFixed(2)}`;
  return (
    <div className={`page-stack ${isAdmin ? "admin-dashboard-mobile" : ""}`}>
      <header className="page-heading">
        <div>
          <p className="eyebrow">{roleLabel(user.role).toUpperCase()} PORTAL</p>
          <h1>Hello, {user.name?.split(" ")[0] || "there"}</h1>
          <p>Your Zoesoma workspace is ready.</p>
        </div>
        <button
          className="icon-button icon-button--outlined"
          onClick={load}
          aria-label="Refresh dashboard"
        >
          <RefreshCw size={18} />
        </button>
      </header>
      {user.demo && (
        <div className="notice notice--info">
          Student preview mode — sample data only. No production records are
          changed.
        </div>
      )}
      {error && <div className="notice notice--error">{error}</div>}
      {isStudent && (
        <>
          <section className="student-clean-hero">
            <div>
              <span className="student-clean-hero__eyebrow"><GraduationCap size={15} /> STUDENT CORNER</span>
              <h2>{studentProfile.full_name || user.name || "Student account"}</h2>
              <p>{studentProfile.institution || "Your learning and agribusiness workspace"}</p>
            </div>
            <div className="student-clean-hero__id"><small>STUDENT ID</small><strong>{studentId || "Pending ID"}</strong><span>{studentProfile.student_level || "Level not set"}</span></div>
          </section>
          <section className="student-clean-stats">
            <article><Sprout size={18} /><small>ACTIVE PROJECTS</small><strong>{data?.summary?.active_project_count ?? (studentProject ? 1 : 0)}</strong></article>
            <article><WalletCards size={18} /><small>PROJECTED PROFIT</small><strong>{money(data?.summary?.projected_profit)}</strong></article>
            <article><GraduationCap size={18} /><small>TUITION PAID</small><strong>{money(studentTuition.paid)}</strong></article>
          </section>
          <section className="student-clean-grid">
            <article className="student-clean-card student-clean-card--project">
              <div className="student-clean-card__heading"><span><Sprout size={17} /></span><div><small>PROJECT PROGRESS</small><h3>{studentProject?.package_name || "No active project"}</h3></div></div>
              <p>{studentProject ? `${studentProject.capacity_summary || "Production project"} · ${studentProjectProgress}% complete.` : "Approved agricultural projects will appear here."}</p>
              <span className="student-progress-track"><i style={{ width: `${studentProjectProgress}%` }} /></span>
              <div className="student-clean-card__meta"><span>Expected profit<strong>{money(studentProject?.expected_profit)}</strong></span><span>Completion<strong>{studentProject?.expected_end_at ? new Date(studentProject.expected_end_at).toLocaleDateString() : "Not set"}</strong></span></div>
            </article>
            <article className="student-clean-card student-clean-card--tuition">
              <div className="student-clean-card__heading"><span><GraduationCap size={17} /></span><div><small>{studentProfile.academic_year || "CURRENT YEAR"}</small><h3>Tuition overview</h3></div></div>
              <div className="student-clean-card__tuition-row"><span>Allocated<strong>{money(studentTuition.allocated)}</strong></span><span>Paid<strong>{money(studentTuition.paid)}</strong></span><span>Awaiting<strong>{money(studentTuition.awaiting_payment)}</strong></span></div>
              <div className="student-clean-card__progress-label"><span>Funding progress</span><strong>{studentTuition.funding_progress || 0}%</strong></div><span className="student-progress-track"><i style={{ width: `${Math.min(100, Number(studentTuition.funding_progress || 0))}%` }} /></span>
            </article>
          </section>
          <div className="student-clean-actions"><Link to="/student-projects" className="quick-card"><Sprout size={18} /><span>View projects</span><ArrowUpRight size={16} /></Link><Link to="/student-finance" className="quick-card"><WalletCards size={18} /><span>View profit & tuition</span><ArrowUpRight size={16} /></Link></div>
          <section className="student-welcome-hero">
            <div className="student-welcome-hero__copy">
              <span className="student-welcome-hero__eyebrow">
                <GraduationCap size={16} /> STUDENT CORNER
              </span>
              <h2>Grow your future with purpose.</h2>
              <p>
                Your learning journey and agribusiness progress, connected in
                one secure space.
              </p>
              <div className="student-welcome-hero__details">
                <span>
                  <small>STUDENT ID</small>
                  <strong>{studentId || "Pending ID"}</strong>
                </span>
                <span>
                  <small>LEVEL</small>
                  <strong>{studentProfile.student_level || "Not set"}</strong>
                </span>
              </div>
            </div>
            <div className="student-welcome-hero__art">
              <span className="student-welcome-hero__orb student-welcome-hero__orb--one" />
              <span className="student-welcome-hero__orb student-welcome-hero__orb--two" />
              <span className="student-welcome-hero__icon">
                <Sprout size={31} />
              </span>
              <strong>LEARN · GROW · THRIVE</strong>
            </div>
          </section>
          <section className="student-journey-grid">
            <article className="student-journey-card student-journey-card--learning">
              <span className="student-journey-card__icon">
                <BookOpenCheck size={20} />
              </span>
              <div>
                <p className="eyebrow">LEARNING JOURNEY</p>
                <h3>{studentProfile.institution || "Your learning journey"}</h3>
                <p>
                  {studentProfile.student_level
                    ? `Currently studying at ${studentProfile.student_level}.`
                    : "Your school and academic details will appear here."}
                </p>
              </div>
              <CalendarDays size={21} />
            </article>
            <article className="student-journey-card student-journey-card--project">
              <span className="student-journey-card__icon">
                <Sprout size={20} />
              </span>
              <div>
                <p className="eyebrow">AGRIBUSINESS JOURNEY</p>
                <h3>
                  {studentProject
                    ? studentProject.package_name || "Active project"
                    : "Ready for your first project"}
                </h3>
                <p>
                  {studentProject
                    ? `${
                        studentProject.capacity_summary ||
                        "Your linked production project"
                      } · ${studentProjectProgress}% underway.`
                    : "Approved agricultural projects will appear here."}
                </p>
                {studentProject && (
                  <span className="student-progress-track">
                    <i style={{ width: `${studentProjectProgress}%` }} />
                  </span>
                )}
              </div>
              <ArrowUpRight size={21} />
            </article>
          </section>
          <section className="student-tuition-panel">
            <div className="student-tuition-panel__heading">
              <div>
                <p className="eyebrow">TUITION JOURNEY</p>
                <h2>
                  {hasTuitionPlan
                    ? `${
                        studentTuition.academic_year || "Current academic year"
                      } tuition plan`
                    : "Your tuition plan"}
                </h2>
                <p>
                  {hasTuitionPlan
                    ? "Funding and verified school payments are shown separately for transparency."
                    : "Tuition details will appear here after management records the academic year."}
                </p>
              </div>
              <span className="student-tuition-panel__badge">
                <GraduationCap size={18} />{" "}
                {hasTuitionPlan ? "Plan active" : "Awaiting setup"}
              </span>
            </div>
            {hasTuitionPlan && (
              <>
                <div className="student-tuition-metrics">
                  <div>
                    <small>ANNUAL FEES</small>
                    <strong>{money(studentTuition.annual_fee)}</strong>
                  </div>
                  <div>
                    <small>ALLOCATED</small>
                    <strong>{money(studentTuition.allocated)}</strong>
                  </div>
                  <div>
                    <small>PAID TO SCHOOL</small>
                    <strong>{money(studentTuition.paid)}</strong>
                  </div>
                  <div>
                    <small>AWAITING PAYMENT</small>
                    <strong>{money(studentTuition.awaiting_payment)}</strong>
                  </div>
                </div>
                <div className="student-tuition-progress-grid">
                  <div>
                    <div>
                      <span>Funding progress</span>
                      <strong>{studentTuition.funding_progress || 0}%</strong>
                    </div>
                    <span className="student-progress-track">
                      <i
                        style={{
                          width: `${Math.min(
                            100,
                            Number(studentTuition.funding_progress || 0)
                          )}%`,
                        }}
                      />
                    </span>
                  </div>
                  <div>
                    <div>
                      <span>Payment progress</span>
                      <strong>{studentTuition.payment_progress || 0}%</strong>
                    </div>
                    <span className="student-progress-track">
                      <i
                        style={{
                          width: `${Math.min(
                            100,
                            Number(studentTuition.payment_progress || 0)
                          )}%`,
                        }}
                      />
                    </span>
                  </div>
                </div>
                <p className="student-tuition-note">
                  {studentTuition.schedule
                    ? `Payment schedule: ${studentTuition.schedule}.`
                    : "Payment schedule will be confirmed by management."}
                </p>
              </>
            )}
          </section>
          <section className="student-guardian-panel">
            <div className="student-guardian-panel__heading">
              <div>
                <p className="eyebrow">STUDENT SUPPORT CIRCLE</p>
                <h2>Guardians linked to this account</h2>
              </div>
              <UsersRound size={21} />
            </div>
            <div className="student-guardian-grid">
              {[
                ["Primary sponsor", data?.summary?.guardians?.primary],
                ["Alternate guardian", data?.summary?.guardians?.alternate],
              ].map(([label, guardian]) => (
                <article key={label}>
                  <small>{label}</small>
                  <strong>{guardian?.name || "Not recorded"}</strong>
                  <span>
                    {guardian?.relationship || "Relationship not recorded"}
                  </span>
                  {guardian?.phone && <span>{guardian.phone}</span>}
                </article>
              ))}
            </div>
          </section>
        </>
      )}
      {user.role === "network_user" && (
        <section
          className={`member-rank-hero member-rank-hero--${rankClass(
            memberRank
          )}`}
        >
          <div className="member-rank-hero__copy">
            <span className="member-rank-hero__eyebrow">
              <MineralSymbol rank={memberRank} /> MEMBER JOURNEY
            </span>
            <h2>{memberRank}</h2>
            <p>
              {memberProgress?.next_rank
                ? `Your next milestone is ${memberProgress.next_rank}.`
                : "You are at the highest configured rank."}
            </p>
            <div className="member-rank-hero__meta">
              <span>
                <small>APPROVED CLIENTS</small>
                <strong>{memberNetwork?.approved_clients ?? "—"}</strong>
              </span>
              <span>
                <small>NETWORK MEMBERS</small>
                <strong>
                  {memberNetwork?.network_clients ??
                    memberNetwork?.approved_members ??
                    "—"}
                </strong>
              </span>
            </div>
          </div>
          <div
            className={`member-rank-hero__progress ${
              hasMemberProgress ? "" : "is-reference-only"
            }`}
          >
            <div>
              <span>
                {memberProgress?.next_rank
                  ? `KPI progress to ${memberProgress.next_rank}`
                  : "KPI promotion standing"}
              </span>
              <strong>
                {hasMemberProgress
                  ? `${memberProgressValue}%`
                  : isHighestRank
                  ? "100%"
                  : "—"}
              </strong>
            </div>
            <i>
              <b style={{ width: `${visibleProgressValue}%` }} />
            </i>
            <p>
              {memberProgress?.qualification ||
                (isHighestRank
                  ? "Diamond Manager rank achieved."
                  : "Promotion KPI criteria are maintained by the live Member Portal.")}
            </p>
          </div>
        </section>
      )}
      {isClient && (
        <>
          <section className="client-mobile-hero">
            <div className="client-mobile-hero__copy">
              <span className="client-mobile-hero__eyebrow"><BriefcaseBusiness size={15} /> CLIENT PORTAL</span>
              <h2>{clientProfile.full_name || user.name || "Client account"}</h2>
              <p>Projects, investment records and official subscription receipts in one secure workspace.</p>
              <div className="client-mobile-hero__meta"><span><small>CLIENT ID</small><strong>{clientProfile.client_code || user.client_code || "—"}</strong></span><span><small>STATUS</small><strong>{user.status === "active" ? "Active" : user.status || "Active"}</strong></span></div>
            </div>
            <span className="client-mobile-hero__seal"><ShieldCheck size={27} /></span>
          </section>
          <section className="client-mobile-stats">
            <article><Layers3 size={18} /><small>ACTIVE PROJECTS</small><strong>{clientProjectCount}</strong></article>
            <article><WalletCards size={18} /><small>INVESTED CAPITAL</small><strong>USD {Number(clientCapital || 0).toFixed(2)}</strong></article>
            <article><CreditCard size={18} /><small>SUBSCRIPTION</small><strong>{clientSubscription.status === "active" ? "Active" : clientSubscription.status || "Not started"}</strong></article>
          </section>
          <section className="client-mobile-actions">
            <Link to="/projects" className="quick-card"><Layers3 size={19} /><span>View my projects</span><ArrowUpRight size={16} /></Link>
            <Link to="/subscription" className="quick-card"><CreditCard size={19} /><span>Subscription receipts</span><ArrowUpRight size={16} /></Link>
          </section>
        </>
      )}
      <section className="welcome-panel">
        <div>
          <span className="welcome-kicker">
            <Sparkles size={15} /> SECURE WORKSPACE
          </span>
          <h2>One connected business workspace.</h2>
          <p>
            Access the information and tools permitted for your account from one
            secure place.
          </p>
        </div>
        <ShieldCheck size={46} strokeWidth={1.4} />
      </section>
      <div className="stats-grid">
        {isAdmin ? (
          <>
            <Stat
              icon={UsersRound}
              label="Total members"
              value={summary.total_members}
            />
            <Stat
              icon={UsersRound}
              label="Active members"
              value={summary.active_members}
              tone="stat-card--green"
            />
            <Stat
              icon={BriefcaseBusiness}
              label="Total clients"
              value={summary.total_clients}
            />
            <Stat
              icon={ClipboardCheck}
              label="Pending clients"
              value={summary.pending_clients}
              tone="stat-card--orange"
            />
          </>
        ) : isStudent ? (
          <>
            <Stat
              icon={BriefcaseBusiness}
              label="Active projects"
              value={summary.active_project_count ?? 0}
            />
            <Stat
              icon={WalletCards}
              label="Invested capital"
              value={`USD ${Number(summary.total_capital_invested || 0).toFixed(
                2
              )}`}
              tone="stat-card--orange"
            />
            <Stat
              icon={ClipboardCheck}
              label="Student ID"
              value={studentId || "—"}
            />
            <Stat
              icon={CreditCard}
              label="Account status"
              value="Active"
              tone="stat-card--green"
            />
          </>
        ) : (
          <>
            <Stat
              icon={WalletCards}
              label="Recorded earnings"
              value={
                summary.total_earned ??
                summary.total_earnings ??
                summary.totalEarnings
              }
              tone="stat-card--orange"
            />
            <Stat
              icon={BriefcaseBusiness}
              label="Active projects"
              value={summary.active_project_count ?? summary.active_projects}
            />
            <Stat
              icon={UsersRound}
              label="Network members"
              value={summary.network_members ?? summary.total_members}
            />
            <Stat
              icon={CreditCard}
              label="Account status"
              value={user.status === "active" ? "Active" : user.status}
              tone="stat-card--green"
            />
          </>
        )}
      </div>
      <section className="section-heading">
        <div>
          <p className="eyebrow">QUICK ACCESS</p>
          <h2>Continue where you left off</h2>
        </div>
      </section>
      <div className="quick-grid">
        {user.role === "network_user" && (
          <>
            <Link to="/network" className="quick-card">
              <UsersRound size={21} />
              <span>View my network</span>
              <ArrowUpRight size={17} />
            </Link>
            <Link to="/earnings" className="quick-card">
              <WalletCards size={21} />
              <span>Review earnings</span>
              <ArrowUpRight size={17} />
            </Link>
          </>
        )}
        {(user.role === "client" ||
          user.role === "student" ||
          user.role === "project_manager") && (
          <Link
            to={user.role === "student" ? "/student-projects" : "/projects"}
            className="quick-card"
          >
            <Layers3 size={21} />
            <span>
              {user.role === "student" ? "Student projects" : "Open projects"}
            </span>
            <ArrowUpRight size={17} />
          </Link>
        )}
        {(user.role === "shop_operator" ||
          user.role === "franchise_manager") && (
          <Link to="/shop" className="quick-card">
            <CreditCard size={21} />
            <span>Open shop workspace</span>
            <ArrowUpRight size={17} />
          </Link>
        )}
        {(user.role === "administrator" ||
          user.role === "managing_director") && (
          <>
            <Link to="/admin-member-applications" className="quick-card">
              <ClipboardCheck size={21} />
              <span>Member applications</span>
              <ArrowUpRight size={17} />
            </Link>
            <Link to="/admin-client-registrations" className="quick-card">
              <UsersRound size={21} />
              <span>Client registrations</span>
              <ArrowUpRight size={17} />
            </Link>
            <Link to="/admin-cards" className="quick-card">
              <CreditCard size={21} />
              <span>Membership cards</span>
              <ArrowUpRight size={17} />
            </Link>
            <Link to="/admin-notifications" className="quick-card">
              <ShieldCheck size={21} />
              <span>Approval notifications</span>
              <ArrowUpRight size={17} />
            </Link>
          </>
        )}
        <Link to="/account" className="quick-card">
          <ShieldCheck size={21} />
          <span>Account and security</span>
          <ArrowUpRight size={17} />
        </Link>
        <Link to="/portals" className="quick-card">
          <Layers3 size={21} />
          <span>View all authorized portals</span>
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </div>
  );
}
