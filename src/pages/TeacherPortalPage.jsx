import { useEffect, useState } from "react";
import { BriefcaseBusiness, Check, Clock3, GraduationCap, MapPin, RefreshCw, Star, UserRound, UsersRound, X } from "lucide-react";
import { Link } from "react-router-dom";
import { getData, patchData, postData } from "../services/api";
import LoadingState from "../components/LoadingState";
import { useAuthStore } from "../store/authStore";

const records = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const initials = (name = "Teacher") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

function TeacherCard({ teacher }) {
  return <article className="teacher-profile-card">
    <div className="teacher-profile-card__avatar">{teacher.profile_photo_path ? <img src={teacher.profile_photo_path} alt="" /> : initials(teacher.full_name)}</div>
    <div className="teacher-profile-card__body"><strong>{teacher.full_name}</strong><span>{(teacher.subjects || []).slice(0, 3).join(" · ") || "Subjects to be added"}</span><small><MapPin size={13} /> {[teacher.city_town, teacher.country].filter(Boolean).join(", ") || "Location not set"}</small></div>
    <div className="teacher-profile-card__rating"><Star size={14} fill="currentColor" /> {teacher.average_rating || "New"}<small>{teacher.years_experience || 0} yrs experience</small></div>
  </article>;
}

export default function TeacherPortalPage({ section = "dashboard" }) {
  const user = useAuthStore((state) => state.user);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setError("");
    if (user?.demo && user.role === "teacher") {
      setData({
        profile: { full_name: "Tariro Moyo", highest_qualification: "Bachelor of Education", years_experience: 6, biography: "Helping learners build confidence through clear, practical lessons.", subjects: ["Mathematics", "Biology"], educational_levels: ["Secondary"], curricula: ["ZIMSEC"], city_town: "Mutare", country: "Zimbabwe", is_available: true, is_visible: true },
        summary: { total_requests: 4, pending_requests: 1, active_connections: 2, average_rating: "4.8" },
        data: [],
      });
      return;
    }
    try {
      const endpoint = section === "dashboard" ? "/teacher/dashboard" : section === "profile" ? "/teacher/profile" : section === "requests" ? "/teacher/lesson-requests" : section === "opportunities" ? "/teacher/opportunities" : "/teacher/reviews";
      setData(await getData(endpoint));
    } catch (loadError) { setError(loadError.message); }
  };
  useEffect(() => { void load(); }, [section, user?.demo]);
  if (!data && !error) return <LoadingState />;
  const profile = data?.profile || data?.teacher || {};
  const summary = data?.summary || {};
  const list = records(data);
  const actOnRequest = async (id, action) => { setBusy(true); try { await patchData(`/teacher/lesson-requests/${id}`, { action }); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const expressInterest = async (id) => { setBusy(true); try { await postData(`/teacher/opportunities/${id}/interest`, {}); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const toggleVisibility = async () => { setBusy(true); try { await patchData("/teacher/profile", { is_visible: !profile.is_visible }); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <div className="page-stack teacher-portal-page">
    <header className="page-heading"><div><p className="eyebrow">TEACHER PORTAL</p><h1>{section === "dashboard" ? `Welcome, ${(profile.full_name || "Teacher").split(" ")[0]}` : section === "profile" ? "My profile" : section === "requests" ? "Student requests" : section === "opportunities" ? "Teaching opportunities" : "Ratings & reviews"}</h1><p>{section === "dashboard" ? "Connect with students and manage your teaching availability." : "Your professional teaching workspace."}</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh"><RefreshCw size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    {section === "dashboard" && <>
      <section className="teacher-welcome-panel"><div><span className="teacher-kicker"><GraduationCap size={15} /> INDEPENDENT TEACHER</span><h2>{profile.full_name || "Your teaching profile"}</h2><p>{profile.biography || "Help students learn with confidence through trusted extra lessons."}</p></div><div className="teacher-availability-pill"><i /> {profile.is_available ? "Available for requests" : "Currently unavailable"}</div></section>
      <section className="teacher-stats-grid">{[[UsersRound, "Requests received", summary.total_requests || 0], [Clock3, "Pending requests", summary.pending_requests || 0], [Check, "Active connections", summary.active_connections || 0], [Star, "Average rating", summary.average_rating || "New", `${summary.reviews_count || 0} review${Number(summary.reviews_count || 0) === 1 ? "" : "s"}`]].map(([Icon, label, value, note]) => <article className="teacher-stat-card" key={label}><Icon size={20} /><small>{label}</small><strong>{value}</strong>{note && <em>{note}</em>}</article>)}</section>
      {/* The profile visibility control has been removed. Teachers remain discoverable while they are active. */}
      <section className="teacher-dashboard-grid"><article className="teacher-portal-panel"><div className="teacher-panel-heading"><div><p className="eyebrow">YOUR PROFILE</p><h2>Be discoverable</h2></div><UserRound size={20} /></div><p>Keep your subjects, location and availability current so students can find the right support.</p><button className="primary-button" onClick={toggleVisibility} disabled={busy}>{profile.is_visible ? "Hide profile temporarily" : "Show profile"}</button></article><article className="teacher-portal-panel"><div className="teacher-panel-heading"><div><p className="eyebrow">NEXT STEP</p><h2>Review your requests</h2></div><BriefcaseBusiness size={20} /></div><p>{summary.pending_requests ? `You have ${summary.pending_requests} request${summary.pending_requests === 1 ? "" : "s"} waiting for a response.` : "New student requests will appear here."}</p><Link className="quick-card" to="/teacher-requests">Open student requests</Link></article></section>
    </>}
    {section === "profile" && <section className="teacher-portal-panel teacher-profile-detail"><div className="teacher-profile-detail__top"><div className="teacher-profile-card__avatar">{initials(profile.full_name)}</div><div><h2>{profile.full_name}</h2><p>{profile.highest_qualification || "Qualification not added"} · {profile.years_experience || 0} years experience</p></div><button className="primary-button" onClick={toggleVisibility} disabled={busy}>{profile.is_visible ? "Hide profile" : "Show profile"}</button></div><div className="teacher-detail-grid"><div><small>SUBJECTS</small><strong>{(profile.subjects || []).join(" · ") || "Not added"}</strong></div><div><small>LEVELS</small><strong>{(profile.educational_levels || []).join(" · ") || "Not added"}</strong></div><div><small>CURRICULA</small><strong>{(profile.curricula || []).join(" · ") || "Not added"}</strong></div><div><small>LOCATION</small><strong>{[profile.city_town, profile.country].filter(Boolean).join(", ") || "Not added"}</strong></div></div><p className="teacher-profile-bio">{profile.biography || "Add a short professional biography to help students understand your teaching approach."}</p></section>}
    {section === "requests" && <section className="teacher-list">{list.length ? list.map((request) => <article className="teacher-request-card" key={request.id}><div><span className={`teacher-request-status teacher-request-status--${request.status}`}>{request.status}</span><h2>{request.subject}</h2><p>{request.educational_level || "Level not specified"} · {request.teaching_method || "Method flexible"}</p><small>{request.general_location || "Location to coordinate"}</small></div>{request.status === "pending" && <div className="teacher-request-actions"><button className="primary-button" onClick={() => actOnRequest(request.id, "accept")} disabled={busy}><Check size={16} /> Accept</button><button className="secondary-button" onClick={() => actOnRequest(request.id, "decline")} disabled={busy}><X size={16} /> Decline</button></div>}</article>) : <div className="empty-state"><BriefcaseBusiness size={24} /><h2>No student requests yet</h2><p>New lesson requests will appear here.</p></div>}</section>}
    {section === "opportunities" && <section className="teacher-list">{list.length ? list.map((opportunity) => <article className="teacher-request-card" key={opportunity.id}><div><span className="teacher-request-status teacher-request-status--open">Open opportunity</span><h2>{opportunity.subject}</h2><p>{opportunity.educational_level || "Any level"} · {opportunity.teaching_method || "Flexible method"}</p><small>{opportunity.general_location || "Location not specified"}</small></div><button className="primary-button" onClick={() => expressInterest(opportunity.id)} disabled={busy || opportunity.has_expressed_interest}>{opportunity.has_expressed_interest ? "Interest sent" : "Express interest"}</button></article>) : <div className="empty-state"><BriefcaseBusiness size={24} /><h2>No matching opportunities</h2><p>New student opportunities will appear here.</p></div>}</section>}
    {section === "reviews" && <section className="teacher-list">{list.length ? list.map((review) => <article className="teacher-review-card" key={review.id}><div className="teacher-review-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div><p>{review.review || "No written comment."}</p><small>{review.student?.name || "Student account"}</small></article>) : <div className="empty-state"><Star size={24} /><h2>No reviews yet</h2><p>Reviews become available after completed arrangements.</p></div>}</section>}
  </div>;
}
