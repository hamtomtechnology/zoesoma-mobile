import { useEffect, useState } from "react";
import { GraduationCap, RefreshCw, Search, UserRound } from "lucide-react";
import { getData, patchData } from "../services/api";
import LoadingState from "../components/LoadingState";

const records = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const initials = (name = "Teacher") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const load = async () => { setError(""); try { setTeachers(await getData(`/admin/teachers${query ? `?q=${encodeURIComponent(query)}` : ""}`)); } catch (e) { setError(e.message); } };
  useEffect(() => { void load(); }, []);
  const toggle = async (teacher) => { try { await patchData(`/admin/teachers/${teacher.id}/status`, { status: teacher.user?.status === "active" ? "suspended" : "active" }); await load(); } catch (e) { setError(e.message); } };
  if (!teachers && !error) return <LoadingState />;
  const list = records(teachers);
  return <div className="page-stack teacher-admin-page"><header className="page-heading"><div><p className="eyebrow">TEACHER MANAGEMENT</p><h1>Teacher directory</h1><p>Monitor independent teacher profiles and safeguarding visibility.</p></div><button className="icon-button icon-button--outlined" onClick={load} aria-label="Refresh"><RefreshCw size={18} /></button></header>{error && <div className="notice notice--error">{error}</div>}<div className="admin-directory-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder="Search teachers by name" /><button className="primary-button" onClick={load}>Search</button></div><section className="teacher-admin-list">{list.length ? list.map((teacher) => <article className="teacher-admin-card" key={teacher.id}><span className="teacher-directory-avatar"><UserRound size={19} /></span><div><strong>{teacher.full_name}</strong><small>{(teacher.subjects || []).join(" · ") || "Subjects not listed"}</small><small>{teacher.city_town || "Location not set"} · {teacher.user?.email}</small></div><span className={`teacher-admin-status ${teacher.user?.status === "active" ? "is-active" : "is-suspended"}`}>{teacher.user?.status || "active"}</span><button className="secondary-button" onClick={() => toggle(teacher)}>{teacher.user?.status === "active" ? "Suspend" : "Restore"}</button></article>) : <div className="empty-state"><GraduationCap size={24} /><h2>No teachers registered yet</h2><p>Teacher accounts appear here immediately after self-registration.</p></div>}</section></div>;
}
