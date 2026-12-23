import { useEffect, useState } from "react";
import { ArrowLeft, BookOpenCheck, MapPin, Search, Send, Star, UsersRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getData, postData } from "../services/api";
import LoadingState from "../components/LoadingState";
import { useAuthStore } from "../store/authStore";

const records = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const initials = (name = "Teacher") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
const ratingValue = (value) => Math.max(0, Math.min(5, Number(value || 0)));

function StarRating({ value = 0, interactive = false, onChange }) {
  const rating = ratingValue(value);
  return <span className={`star-rating ${interactive ? "star-rating--interactive" : ""}`} aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => interactive ? <button type="button" key={star} className={star <= rating ? "is-filled" : ""} onClick={() => onChange?.(star)} aria-label={`${star} star${star === 1 ? "" : "s"}`}><Star size={18} fill="currentColor" /></button> : <Star key={star} size={15} fill={star <= rating ? "currentColor" : "none"} />)}
  </span>;
}

function RatingSummary({ teacher }) {
  const average = ratingValue(teacher.average_rating);
  return <span className="teacher-rating-summary"><StarRating value={average} /><b>{average ? Number(teacher.average_rating).toFixed(1) : "New"}</b><small>({Number(teacher.reviews_count || 0)} review{Number(teacher.reviews_count || 0) === 1 ? "" : "s"})</small></span>;
}

export default function StudentExtraLessonsPageV2() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const [tab, setTab] = useState("teachers");
  const [teachers, setTeachers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [values, setValues] = useState({ subject: "", educational_level: "", teaching_method: "", preferred_times: "", general_location: "", learning_requirements: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const load = async () => {
    setError("");
    if (user?.demo && user.role === "student") {
      setTeachers([{ id: "teacher-preview", full_name: "Tariro Moyo", subjects: ["Mathematics", "Biology"], educational_levels: ["Secondary"], curricula: ["ZIMSEC"], city_town: "Mutare", country: "Zimbabwe", years_experience: 6, average_rating: "4.8", reviews_count: 12, biography: "Helping learners build confidence through clear, practical lessons.", teaching_methods: ["Physical lessons", "Online lessons"], available_days: ["Saturday", "Sunday"], preferred_hours: "09:00-15:00" }]);
      setRequests([]); setLoaded(true); return;
    }
    try {
      const [teacherResult, requestResult] = await Promise.allSettled([
        getData(`/student-portal/teachers${query ? `?q=${encodeURIComponent(query)}` : ""}`),
        getData("/student-portal/lesson-requests"),
      ]);
      if (teacherResult.status === "rejected") throw teacherResult.reason;
      setTeachers(records(teacherResult.value));
      setRequests(requestResult.status === "fulfilled" ? records(requestResult.value) : []);
      if (requestResult.status === "rejected" && requestResult.reason?.response?.status !== 404) setError(requestResult.reason.message);
    } catch (e) { setError(e.message); } finally { setLoaded(true); }
  };
  useEffect(() => { void load(); }, [user?.demo]);
  const viewTeacher = async (teacher) => {
    if (teacher.id === "teacher-preview") { setDetails(teacher); return; }
    try { const response = await getData(`/student-portal/teachers/${teacher.id}`); setDetails(response?.teacher || response); } catch (e) { setError(e.message); }
  };
  const requestLessons = async (event) => {
    event.preventDefault(); setError("");
    try { const result = await postData("/student-portal/lesson-requests", { ...values, teacher_profile_id: selected.id, subject: values.subject || (selected.subjects || [])[0] }); setSelected(null); setMessage("Lesson request sent to the teacher. Your professional request conversation is ready."); await load(); navigate(`/messages?request=${result?.id || ""}`); } catch (e) { setError(e.message); }
  };
  const submitReview = async (event) => {
    event.preventDefault();
    if (!reviewTarget || !reviewRating) { setError("Please select a star rating first."); return; }
    setReviewBusy(true); setError("");
    try {
      await postData(`/student-portal/lesson-requests/${reviewTarget.id}/review`, { rating: reviewRating, review: reviewText.trim() || null });
      setReviewTarget(null); setReviewRating(0); setReviewText(""); setMessage("Your teacher rating was submitted successfully."); await load();
    } catch (e) { setError(e.message); } finally { setReviewBusy(false); }
  };
  if (!loaded) return <LoadingState />;
  return <div className="page-stack extra-lessons-page">
    <header className="page-heading"><div><p className="eyebrow">STUDENT CORNER</p><h1>Extra lessons</h1><p>Find teaching support, view ratings and send a lesson request directly to a teacher.</p></div><button className="icon-button icon-button--outlined" onClick={() => navigate(-1)} aria-label="Go back"><ArrowLeft size={18} /></button></header>
    {message && <div className="notice notice--info">{message}</div>}{error && <div className="notice notice--error">{error}</div>}
    <nav className="extra-lessons-tabs"><button className={tab === "teachers" ? "is-active" : ""} onClick={() => setTab("teachers")}><UsersRound size={17} /> Find a teacher</button><button className={tab === "requests" ? "is-active" : ""} onClick={() => setTab("requests")}><BookOpenCheck size={17} /> My requests</button><button type="button" onClick={() => navigate("/messages")}><Send size={17} /> Messages</button></nav>
    {tab === "teachers" && <><div className="extra-lessons-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder="Search teachers, subjects or towns" /><button className="primary-button" onClick={load}>Search</button></div><section className="teacher-directory">{teachers.length ? teachers.map((teacher) => <article className="teacher-directory-card" key={teacher.id}><div className="teacher-directory-avatar">{initials(teacher.full_name)}</div><div className="teacher-directory-content"><div className="teacher-directory-title"><h2>{teacher.full_name}</h2><RatingSummary teacher={teacher} /></div><p>{(teacher.subjects || []).join(" · ") || "Subjects not listed"}</p><small><MapPin size={13} /> {[teacher.city_town, teacher.country].filter(Boolean).join(", ") || "Location not specified"} · {teacher.years_experience || 0} years experience</small></div><div className="teacher-directory-actions"><button className="secondary-button" type="button" onClick={() => viewTeacher(teacher)}>View details</button><button className="primary-button" onClick={() => { setSelected(teacher); setValues((current) => ({ ...current, subject: teacher.subjects?.[0] || "" })); }}>Request lessons</button></div></article>) : <div className="empty-state"><UsersRound size={24} /><h2>No teachers found</h2><p>Try another name, subject or location.</p></div>}</section></>}
    {tab === "requests" && <section className="teacher-directory">{requests.length ? requests.map((request) => <article className="teacher-request-card" key={request.id}><div><span className={`teacher-request-status teacher-request-status--${request.status}`}>{request.status}</span><h2>{request.subject}</h2><p>{request.teacher?.full_name || "Teacher"}</p><small>{request.general_location || "Location to coordinate"}</small>{request.review && <span className="teacher-request-rated"><Star size={13} fill="currentColor" /> Rated {request.review.rating}/5</span>}</div><div className="teacher-request-actions">{request.status === "completed" && !request.review && <button className="primary-button" type="button" onClick={() => { setReviewTarget(request); setReviewRating(0); setReviewText(""); }}><Star size={16} /> Rate teacher</button>}</div></article>) : <div className="empty-state"><BookOpenCheck size={24} /><h2>No lesson requests yet</h2><p>Choose a teacher to request extra lessons.</p></div>}</section>}
    {details && <div className="teacher-request-overlay" role="dialog" aria-modal="true"><article className="teacher-request-modal teacher-details-modal"><button type="button" className="teacher-modal-close" onClick={() => setDetails(null)} aria-label="Close">×</button><div className="teacher-detail-hero"><div className="teacher-directory-avatar">{initials(details.full_name)}</div><div><p className="eyebrow">TEACHER PROFILE</p><h2>{details.full_name}</h2><RatingSummary teacher={details} /><small><MapPin size={13} /> {[details.city_town, details.country].filter(Boolean).join(", ") || "Location not specified"}</small></div></div><p>{details.biography || "Professional teaching support for students."}</p><div className="teacher-detail-grid"><div><small>SUBJECTS</small><strong>{(details.subjects || []).join(" · ") || "Not listed"}</strong></div><div><small>LEVELS</small><strong>{(details.educational_levels || []).join(" · ") || "Not listed"}</strong></div><div><small>CURRICULA</small><strong>{(details.curricula || []).join(" · ") || "Not listed"}</strong></div><div><small>EXPERIENCE</small><strong>{details.years_experience || 0} years</strong></div><div><small>AVAILABLE DAYS</small><strong>{(details.available_days || []).join(" · ") || "Schedule not listed"}</strong></div><div><small>PREFERRED HOURS</small><strong>{details.preferred_hours || "To coordinate"}</strong></div></div><button className="primary-button" onClick={() => { setDetails(null); setSelected(details); setValues((current) => ({ ...current, subject: details.subjects?.[0] || "" })); }}>Request lessons <Send size={17} /></button></article></div>}
    {selected && <div className="teacher-request-overlay" role="dialog" aria-modal="true"><form className="teacher-request-modal" onSubmit={requestLessons}><button type="button" className="teacher-modal-close" onClick={() => setSelected(null)} aria-label="Close">×</button><p className="eyebrow">REQUEST EXTRA LESSONS</p><h2>{selected.full_name}</h2><p>Share the learning support you need. No payment is handled in Zoe Soma.</p><label>Subject<input required value={values.subject} onChange={(e) => setValues({ ...values, subject: e.target.value })} /></label><label>Educational level<input value={values.educational_level} onChange={(e) => setValues({ ...values, educational_level: e.target.value })} /></label><div className="teacher-form-grid"><label>Preferred method<input value={values.teaching_method} onChange={(e) => setValues({ ...values, teaching_method: e.target.value })} placeholder="Online or physical" /></label><label>Preferred times<input value={values.preferred_times} onChange={(e) => setValues({ ...values, preferred_times: e.target.value })} /></label></div><label>General location<input value={values.general_location} onChange={(e) => setValues({ ...values, general_location: e.target.value })} /></label><label>Additional requirements<textarea rows="3" value={values.learning_requirements} onChange={(e) => setValues({ ...values, learning_requirements: e.target.value })} /></label><button className="primary-button" type="submit">Send request <Send size={17} /></button></form></div>}
    {reviewTarget && <div className="teacher-request-overlay" role="dialog" aria-modal="true"><form className="teacher-request-modal teacher-rating-modal" onSubmit={submitReview}><button type="button" className="teacher-modal-close" onClick={() => setReviewTarget(null)} aria-label="Close">×</button><p className="eyebrow">TEACHER FEEDBACK</p><h2>Rate {reviewTarget.teacher?.full_name || "your teacher"}</h2><p>Your rating helps other students find trusted teaching support.</p><div className="teacher-rating-picker"><small>YOUR RATING</small><StarRating value={reviewRating} interactive onChange={setReviewRating} /><strong>{reviewRating ? `${reviewRating} out of 5 stars` : "Select a rating"}</strong></div><label>Review (optional)<textarea rows="4" value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your teaching experience" /></label><button className="primary-button" type="submit" disabled={reviewBusy || !reviewRating}>{reviewBusy ? "Submitting…" : "Submit rating"} <Star size={17} fill="currentColor" /></button></form></div>}
  </div>;
}
