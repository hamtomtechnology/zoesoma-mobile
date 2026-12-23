import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CheckCheck, Circle, MessageCircle, Send, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getData, postData } from "../services/api";
import LoadingState from "../components/LoadingState";
import { useAuthStore } from "../store/authStore";

const records = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const date = (value) => value ? new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value)) : "Not available";
const conversationTime = (value) => value ? new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date(value)) : "";
const lastSeen = (teacher) => teacher?.is_online ? "Online now" : teacher?.last_seen_at ? `Last seen ${date(teacher.last_seen_at)}` : "Last seen unavailable";

export default function LessonMessagesPage() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const teacherView = user?.role === "teacher";
  const prefix = teacherView ? "/teacher" : "/student-portal";
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const demoConversation = {
    id: "demo-request",
    status: "accepted",
    subject: "Mathematics",
    unread_count: 1,
    teacher: { full_name: "Tariro Moyo", average_rating: "4.8", is_online: true, last_seen_at: new Date().toISOString() },
    messages: [
      { id: "demo-request-message", mine: true, message_type: "lesson_request", body: "PROFESSIONAL LESSON REQUEST\nSubject: Mathematics\nEducational level: Secondary\nTeaching method: Online lessons\nPreferred times: Saturday morning", created_at: new Date().toISOString() },
      { id: "demo-reply-message", mine: false, message_type: "message", body: "Thank you for your request. I can assist with the Saturday morning lessons. Let us coordinate the preferred time here.", created_at: new Date().toISOString() },
    ],
  };
  const loadConversations = async (quiet = false) => {
    if (!quiet) setLoading(true);
    try { setConversations(records(await getData(`${prefix}/conversations`))); setError(""); } catch (requestError) { setError(requestError.message); } finally { if (!quiet) setLoading(false); }
  };
  const openConversation = async (id) => {
    setSelectedId(id); setError("");
    if (user?.demo) {
      setConversation(conversations.find((item) => String(item.id) === String(id)) || demoConversation);
      setConversations((items) => items.map((item) => String(item.id) === String(id) ? { ...item, unread_count: 0 } : item));
      window.dispatchEvent(new CustomEvent("messages-count-changed", { detail: { unreadCount: 0 } }));
      return;
    }
    try { setConversation(await getData(`${prefix}/conversations/${id}`)); setConversations((items) => items.map((item) => String(item.id) === String(id) ? { ...item, unread_count: 0 } : item)); window.dispatchEvent(new CustomEvent("messages-count-changed", { detail: { unreadCount: 0 } })); } catch (requestError) { setError(requestError.message); }
  };
  useEffect(() => {
    if (user?.demo) {
      setConversations([demoConversation]); setConversation(null); setSelectedId(null); setLoading(false); return;
    }
    void loadConversations();
  }, [prefix, user?.demo]);
  useEffect(() => {
    if (user?.demo) return undefined;
    const timer = window.setInterval(() => { void loadConversations(true); if (selectedId) void openConversation(selectedId); }, 15000);
    return () => window.clearInterval(timer);
  }, [selectedId, prefix]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [conversation?.messages?.length, selectedId]);
  const send = async (event) => {
    event.preventDefault(); if (!body.trim() || !selectedId) return;
    setBusy(true); setError("");
    try {
      if (user?.demo) {
        const message = { id: `demo-${Date.now()}`, mine: true, message_type: "message", body: body.trim(), created_at: new Date().toISOString() };
        setConversation((current) => ({ ...current, messages: [...(current?.messages || []), message] })); setBody("");
      } else {
        await postData(`${prefix}/conversations/${selectedId}/messages`, { body: body.trim() }); setBody(""); await openConversation(selectedId); await loadConversations(true);
      }
    } catch (requestError) { setError(requestError.message); } finally { setBusy(false); }
  };
  if (loading && !conversations.length) return <LoadingState label="Loading messages" />;
  const active = conversation || conversations.find((item) => String(item.id) === String(selectedId));
  const participant = active?.contact || active?.teacher || {};
  const participantName = participant.full_name || participant.name || (teacherView ? "Student" : "Teacher");
  const participantOnlineLabel = teacherView ? "Student account" : lastSeen(participant);
  return <div className="page-stack lesson-messages-page">
    <header className="page-heading"><div><p className="eyebrow">EXTRA LESSONS</p><h1>Messages</h1><p>Coordinate lesson arrangements through a secure request conversation.</p></div><button className="icon-button icon-button--outlined" onClick={() => navigate(-1)} aria-label="Go back"><ArrowLeft size={18} /></button></header>
    {error && <div className="notice notice--error">{error}</div>}
    <div className={`lesson-messages-layout ${active ? "has-active-conversation" : "list-only"}`}>
      <section className="lesson-conversation-list">{conversations.length ? conversations.map((item) => { const contact = item.contact || item.teacher || {}; const name = contact.full_name || contact.name || (teacherView ? "Student" : "Teacher"); const label = `${teacherView ? "Student" : "Teacher"}: ${name}`; const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase(); return <button type="button" className={`lesson-conversation-item ${String(item.id) === String(selectedId) ? "is-active" : ""}`} key={item.id} onClick={() => openConversation(item.id)}><span className="lesson-conversation-avatar"><span className={`lesson-presence-dot ${!teacherView && contact.is_online ? "is-online" : ""}`} />{initials || "?"}</span><span className="lesson-conversation-content"><strong>{label}</strong><small className={item.unread_count > 0 ? "lesson-conversation-preview is-new" : "lesson-conversation-preview"}>{item.last_message?.body?.split("\\n")[0] || "No messages yet"}</small></span><span className="lesson-conversation-meta"><time>{conversationTime(item.last_message?.created_at)}</time>{item.unread_count > 0 && <b className="lesson-unread-badge">{item.unread_count > 9 ? "9+" : item.unread_count}</b>}</span></button>; }) : <div className="lesson-message-empty"><MessageCircle size={23} /><strong>No conversations yet</strong><p>Send a lesson request to start a professional conversation.</p></div>}</section>
      <section className="lesson-chat-panel">{active ? <><header className="lesson-chat-header"><button type="button" className="lesson-chat-back" onClick={() => { setSelectedId(null); setConversation(null); }} aria-label="Back to conversations"><ArrowLeft size={18} /></button><div className="lesson-chat-avatar">{participantName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</div><div><h2>{participantName}</h2><p><span className={`lesson-presence-dot ${!teacherView && participant.is_online ? "is-online" : ""}`} /> {participantOnlineLabel}</p></div><span className="lesson-chat-status">{active.status}</span></header><div className="lesson-chat-safety"><ShieldCheck size={15} /> Keep communication inside Zoe Soma. Never share precise addresses or payment details.</div><div className="lesson-chat-messages">{(active.messages || []).map((message) => <article className={`lesson-chat-bubble ${message.mine ? "is-mine" : ""} ${message.message_type === "lesson_request" ? "is-request" : ""}`} key={message.id}><div>{message.message_type === "lesson_request" && <small><CheckCheck size={13} /> PROFESSIONAL LESSON REQUEST</small>}<p>{message.body}</p><time>{date(message.created_at)}</time></div></article>)}<span ref={messagesEndRef} /></div><form className="lesson-chat-composer" onSubmit={send}><input value={body} onChange={(event) => setBody(event.target.value)} placeholder={active.status === "pending" && !teacherView ? "Messaging opens after the teacher accepts" : "Write a message..."} disabled={busy || (active.status === "pending" && !teacherView)} /><button className="primary-button" type="submit" disabled={busy || !body.trim() || (active.status === "pending" && !teacherView)}><Send size={17} /> Send</button></form></> : null}</section>
    </div>
  </div>;
}
