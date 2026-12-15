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
  const isAdmin =
    user.role === "administrator" || user.role === "managing_director";
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = async () => {
    setError("");
    try {
      const endpoint =
        user.role === "network_user"
          ? "/member-portal/earnings"
          : user.role === "client"
          ? "/client-portal/dashboard"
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
  const studentProject = data?.projects?.[0];
  const studentProjectProgress = Math.min(
    100,
    Math.max(0, Number(studentProject?.progress_percentage || 0))
  );
  const studentTuition = data?.summary?.tuition || {};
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
      {error && <div className="notice notice--error">{error}</div>}
      {isStudent && (
        <>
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
                  <strong>{studentProfile.student_id || "Pending ID"}</strong>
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
              value={data?.student?.student_id || "—"}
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
          <Link to="/projects" className="quick-card">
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
