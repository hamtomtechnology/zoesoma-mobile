import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Copy,
  Edit3,
  FileText,
  Globe2,
  GraduationCap,
  Image,
  MessageCircle,
  Mic,
  Paperclip,
  Reply,
  Send,
  Smile,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import LoadingState from "../components/LoadingState";
import { deleteData, getData, patchData, postData, postFormData } from "../services/api";
import { useAuthStore } from "../store/authStore";
import { allConnectEmojis } from "../connectEmojis";

const rows = (value) =>
  Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const chronologicalMessages = (value) => rows(value).slice().reverse();
const reactions = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
const moreReactions = ["👏", "🔥", "🥰", "😎", "🎉", "✅", "💪", "🤝", "💯", "🌱", "🌟", "🤔"];
const icon = (slug) => {
  const I =
    slug === "world"
      ? Globe2
      : slug === "clients"
      ? BriefcaseBusiness
      : slug === "students"
      ? GraduationCap
      : UsersRound;
  return <I size={19} />;
};
const displayName = (item) =>
  item?.slug === "teachers" ? "ZoeSoma World" : item?.name;
const isAdminSender = (role) =>
  ["admin", "administrator", "managing_director", "project_manager"].includes(
    String(role || "").toLowerCase()
  );
const initials = (value = "") =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "ZS";
const groupedReactions = (message, currentUserId) => {
  const grouped = new Map();
  (Array.isArray(message?.reactions) ? message.reactions : []).forEach((reaction) => {
    const emoji = typeof reaction === "string" ? reaction : reaction?.emoji;
    if (!emoji) return;
    const item = grouped.get(emoji) || { emoji, count: 0, mine: false };
    item.count += Number(reaction?.count ?? 1);
    item.mine ||= Boolean(reaction?.reacted_by_me) || reaction?.user_id === currentUserId;
    grouped.set(emoji, item);
  });
  return [...grouped.values()];
};

export default function ConnectWhatsAppPage() {
  const user = useAuthStore((state) => state.user);
  const [communities, setCommunities] = useState([]),
    [selected, setSelected] = useState(null),
    [messages, setMessages] = useState([]),
    [body, setBody] = useState("");
  const [menuId, setMenuId] = useState(null),
    [reactionId, setReactionId] = useState(null),
    [moreReactionId, setMoreReactionId] = useState(null),
    [replyTo, setReplyTo] = useState(null),
    [editing, setEditing] = useState(null),
    [search, setSearch] = useState(""),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [listOpen, setListOpen] = useState(true);
  const [emojiOpen, setEmojiOpen] = useState(false), [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false), [attachmentAccept, setAttachmentAccept] = useState("*"), [attachments, setAttachments] = useState([]), [recording, setRecording] = useState(false);
  const touchStart = useRef(null);
  const messageListRef = useRef(null);
  const fileInputRef = useRef(null), recorderRef = useRef(null), chunksRef = useRef([]);
  const filtered = useMemo(
    () =>
      communities.filter((item) =>
        displayName(item)?.toLowerCase().includes(search.toLowerCase())
      ),
    [communities, search]
  );
  const load = async () => {
    try {
      setCommunities(rows(await getData("/connect/communities")));
    } catch (exception) {
      setError(exception.message || "Connect is unavailable.");
    } finally {
      setLoading(false);
    }
  };
  const open = async (community) => {
    setSelected(community);
    setListOpen(false);
    setMenuId(null);
    try {
      const items = chronologicalMessages(
        await getData(
          `/connect/communities/${encodeURIComponent(
            community.slug
          )}/messages?per_page=100`
        )
      );
      setMessages(items);
      requestAnimationFrame(() => {
        if (messageListRef.current) {
          messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
        }
      });
    } catch (exception) {
      setError(exception.message || "Conversation could not be opened.");
    }
  };
  const send = async (event) => {
    event.preventDefault();
    if (!selected || (!body.trim() && !attachments.length) || busy || recording) return;
    setBusy(true);
    try {
      const data = editing
        ? await patchData(`/connect/messages/${editing.id}`, {
            body: body.trim(),
          })
        : attachments.length
        ? await postFormData(
            `/connect/communities/${encodeURIComponent(selected.slug)}/messages`,
            (() => { const form = new FormData(); if (body.trim()) form.append("body", body.trim()); if (replyTo?.id) form.append("reply_to_message_id", replyTo.id); attachments.forEach((file) => form.append("attachments[]", file)); return form; })()
          )
        : await postData(
            `/connect/communities/${encodeURIComponent(
              selected.slug
            )}/messages`,
            { body: body.trim(), reply_to_message_id: replyTo?.id }
          );
      const message = data?.data || data;
      setMessages((current) =>
        editing
          ? current.map((item) => (item.id === message.id ? message : item))
          : [...current, message]
      );
      requestAnimationFrame(() => {
        if (messageListRef.current) {
          messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
        }
      });
      setBody("");
      setAttachments([]);
      setReplyTo(null);
      setEditing(null);
    } catch (exception) {
      setError(exception.message || "Message could not be sent.");
    } finally {
      setBusy(false);
    }
  };
  const remove = async (message) => {
    if (!window.confirm("Delete this message?")) return;
    try {
      await deleteData(`/connect/messages/${message.id}`);
      setMessages((current) =>
        current.map((item) =>
          item.id === message.id
            ? { ...item, body: "This message has been removed." }
            : item
        )
      );
      setMenuId(null);
    } catch (exception) {
      setError(exception.message || "Message could not be deleted.");
    }
  };
  const react = async (message, emoji) => {
    try {
      await postData(`/connect/messages/${message.id}/reactions`, { emoji });
      try {
        const refreshed = await getData(
          `/connect/communities/${encodeURIComponent(selected.slug)}/messages?per_page=100`
        );
        setMessages(chronologicalMessages(refreshed));
      } catch {
        // Keep the successful reaction; the next conversation refresh will sync the totals.
      }
      setReactionId(null);
    } catch (exception) {
      setError(exception.message || "Reaction could not be saved.");
    }
  };
  const chooseAttachmentType = (kind) => { const accepts = { photo: "image/*", document: ".pdf,.doc,.docx,.xls,.xlsx,.txt", audio: "audio/*" }; setAttachmentAccept(accepts[kind]); setAttachmentMenuOpen(false); requestAnimationFrame(() => fileInputRef.current?.click()); };
  const chooseFiles = (event) => { setAttachments((current) => [...current, ...Array.from(event.target.files || [])].slice(0, 5)); event.target.value = ""; };
  const startRecording = async () => { if (recording) { recorderRef.current?.stop(); return; } if (!navigator.mediaDevices?.getUserMedia) { setError("Voice recording is not supported on this device."); return; } try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const recorder = new MediaRecorder(stream); chunksRef.current = []; recorder.ondataavailable = (event) => event.data.size && chunksRef.current.push(event.data); recorder.onstop = () => { const file = new File(chunksRef.current, `voice-note-${Date.now()}.webm`, { type: recorder.mimeType || "audio/webm" }); setAttachments((current) => [...current, file].slice(0, 5)); stream.getTracks().forEach((track) => track.stop()); setRecording(false); }; recorderRef.current = recorder; recorder.start(); setRecording(true); } catch { setError("Microphone access was not granted."); } };
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    const closeFloatingMessageControls = (event) => {
      if (event.target.closest(".connect-reaction-picker, .connect-message-react-trigger, .connect-message-more, .connect-message-menu")) return;
      setReactionId(null);
      setMoreReactionId(null);
      setMenuId(null);
    };
    document.addEventListener("pointerdown", closeFloatingMessageControls);
    return () => document.removeEventListener("pointerdown", closeFloatingMessageControls);
  }, []);
  useEffect(() => {
    if (!selected?.slug) return undefined;
    let stopped = false;
    let loadingMessages = false;
    const refreshMessages = async () => {
      if (stopped || loadingMessages || document.visibilityState !== "visible") return;
      loadingMessages = true;
      try {
        const response = await getData(
          `/connect/communities/${encodeURIComponent(selected.slug)}/messages?per_page=100`
        );
        if (!stopped) {
          const items = chronologicalMessages(response);
          const list = messageListRef.current;
          const wasNearBottom = list && list.scrollHeight - list.scrollTop - list.clientHeight < 110;
          setMessages(items);
          if (wasNearBottom) {
            requestAnimationFrame(() => {
              if (messageListRef.current) {
                messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
              }
            });
          }
        }
      } catch {
        // Keep the current conversation visible during temporary network loss.
      } finally {
        loadingMessages = false;
      }
    };
    const interval = window.setInterval(refreshMessages, 3000);
    document.addEventListener("visibilitychange", refreshMessages);
    return () => {
      stopped = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshMessages);
    };
  }, [selected?.slug]);
  if (loading) return <LoadingState label="Opening ZoeSoma Connect…" />;
  return (
    <div
      className={`connect-page ${selected ? "connect-page--open" : ""} ${
        listOpen ? "" : "connect-page--collapsed"
      }`}
    >
      <section className="connect-community-panel">
        <header className="connect-page-heading">
          <div>
            <p className="eyebrow">ZOESOMA CONNECT</p>
            <h1>Communities</h1>
          </div>
          <button
            type="button"
            className="connect-panel-toggle"
            onClick={() => setListOpen(false)}
          >
            <MessageCircle size={27} />
          </button>
        </header>
        <label className="connect-search">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search communities"
          />
        </label>
        <div className="connect-community-list">
          {filtered.map((community) => (
            <button
              type="button"
              className={`connect-community-row ${
                selected?.slug === community.slug ? "is-active" : ""
              }`}
              key={community.slug}
              onClick={() => open(community)}
            >
              <span
                className={`connect-avatar connect-avatar--${community.slug}`}
              >
                {icon(community.slug)}
              </span>
              <span>
                <strong>{displayName(community)}</strong>
                <small>
                  {community.last_message?.body ||
                    community.description ||
                    "Official ZoeSoma community"}
                </small>
              </span>
            </button>
          ))}
        </div>
      </section>
      <button
        type="button"
        className="connect-reveal"
        onClick={() => setListOpen(true)}
      >
        <MessageCircle size={19} />
      </button>
      <section
        className={`connect-conversation ${selected ? "is-visible" : ""}`}
      >
        {!selected ? (
          <div className="connect-placeholder">
            <MessageCircle size={42} />
            <h2>Select a community</h2>
            <p>Choose an official ZoeSoma community to communicate.</p>
          </div>
        ) : (
          <>
            <header className="connect-conversation-header">
              <button
                type="button"
                className="icon-button connect-back"
                onClick={() => {
                  setSelected(null);
                  setListOpen(true);
                }}
              >
                <ArrowLeft size={20} />
              </button>
              <span
                className={`connect-avatar connect-avatar--${selected.slug}`}
              >
                {icon(selected.slug)}
              </span>
              <div>
                <strong>{displayName(selected)}</strong>
                <small>{selected.participant_count || 0} participants</small>
              </div>
            </header>
            <div
              ref={messageListRef}
              className={`connect-message-list connect-message-list--${selected.slug}`}
            >
              {messages.map((message) => {
                const senderId = message.sender?.id ?? message.sender_id;
                const mine =
                  senderId != null &&
                  user?.id != null &&
                  String(senderId) === String(user.id);
                return (
                  <article
                    key={message.id}
                    className={`connect-message-row ${mine ? "is-mine" : ""}`}
                    onTouchStart={(event) => {
                      touchStart.current = event.changedTouches[0].clientX;
                    }}
                    onTouchEnd={(event) => {
                      if (
                        touchStart.current !== null &&
                        event.changedTouches[0].clientX - touchStart.current >
                          70
                      )
                        setReplyTo(message);
                      touchStart.current = null;
                    }}
                  >
                    <button
                      type="button"
                      className="connect-message-react-trigger"
                      onClick={() => {
                        setReactionId(
                          reactionId === message.id ? null : message.id
                        );
                        setMenuId(null);
                      }}
                      aria-label="React to message"
                    >
                      ☺
                    </button>
                    {reactionId === message.id && (
                      <div className="connect-reaction-picker">
                        {(moreReactionId === message.id ? allConnectEmojis : reactions).map((emoji, index) => (
                          <button
                            type="button"
                            key={`${emoji}-${index}`}
                            onClick={() => react(message, emoji)}
                          >
                            {emoji}
                          </button>
                        ))}
                        <button type="button" className="connect-more-reactions" aria-label="Show more reactions" onClick={() => setMoreReactionId(moreReactionId === message.id ? null : message.id)}>
                          {moreReactionId === message.id ? "−" : "+"}
                        </button>
                      </div>
                    )}
                    <span className="connect-message-avatar">
                      {initials(mine ? "You" : message.sender?.name)}
                    </span>
                    <div>
                      <header>
                        <strong>
                          {mine
                            ? "You"
                            : message.sender?.name || "Zoe Soma user"}
                        </strong>
                        {isAdminSender(message.sender?.role) && (
                          <span className="connect-admin-badge">Admin</span>
                        )}
                        <time>
                          {message.created_at
                            ? new Date(message.created_at).toLocaleTimeString(
                                [],
                                { hour: "2-digit", minute: "2-digit" }
                              )
                            : ""}
                        </time>
                        <button
                          type="button"
                          className="connect-message-more"
                          onClick={() => {
                            setMenuId(
                              menuId === message.id ? null : message.id
                            );
                            setReactionId(null);
                          }}
                          aria-label="Message options"
                        >
                          ⌄
                        </button>
                      </header>
                      {message.reply_to && (
                        <small className="connect-quoted">
                          Replying to {message.reply_to.sender_name}:{" "}
                          {message.reply_to.body}
                        </small>
                      )}
                      <p>{message.body || "This message has been removed."}</p>
                      {groupedReactions(message, user?.id).length > 0 && (
                        <div className="connect-message-reactions" aria-label="Message reactions">
                          {groupedReactions(message, user?.id).map((reaction) => (
                            <button
                              type="button"
                              key={reaction.emoji}
                              className={reaction.mine ? "is-mine" : ""}
                              onClick={() => react(message, reaction.emoji)}
                              aria-label={`${reaction.emoji}, ${reaction.count} reaction${reaction.count === 1 ? "" : "s"}`}
                            >
                              <span>{reaction.emoji}</span>
                              {reaction.count > 1 && <small>{reaction.count}</small>}
                            </button>
                          ))}
                        </div>
                      )}
                      {menuId === message.id && (
                        <div className="connect-message-menu">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyTo(message);
                              setMenuId(null);
                            }}
                          >
                            <Reply size={14} />
                            Reply
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(
                                message.body || ""
                              );
                              setMenuId(null);
                            }}
                          >
                            <Copy size={14} />
                            Copy
                          </button>
                          {!mine && (
                            <button
                              type="button"
                              onClick={() => {
                                setReactionId(message.id);
                                setMoreReactionId(null);
                                setMenuId(null);
                              }}
                            >
                              <Smile size={14} />
                              React
                            </button>
                          )}
                          {mine && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditing(message);
                                  setBody(message.body);
                                  setMenuId(null);
                                }}
                              >
                                <Edit3 size={14} />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => remove(message)}
                              >
                                <Trash2 size={14} />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
              {!messages.length && (
                <p className="connect-empty">
                  No messages yet. Start the conversation.
                </p>
              )}
            </div>
            {error && <div className="notice notice--error">{error}</div>}
            {(replyTo || editing) && (
              <div className="admin-support-replying">
                <span>
                  {editing
                    ? "Editing message"
                    : `Replying to ${replyTo?.sender?.name || "message"}`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo(null);
                    setEditing(null);
                    setBody("");
                  }}
                >
                  ×
                </button>
              </div>
            )}
            <form className="connect-composer" onSubmit={send}>
              {attachments.length > 0 && <div className="connect-attachment-preview">{attachments.map((file, index) => <span className="connect-attachment-preview-item" key={`${file.name}-${index}`}><FileText size={14} />{file.name}<button type="button" onClick={() => setAttachments((current) => current.filter((_, item) => item !== index))} aria-label="Remove attachment"><X size={13} /></button></span>)}</div>}
              {emojiOpen && <div className="connect-emoji-picker">{allConnectEmojis.map((emoji, index) => <button type="button" key={`${emoji}-${index}`} onClick={() => setBody((current) => `${current}${emoji}`)}>{emoji}</button>)}</div>}
              <input ref={fileInputRef} type="file" hidden multiple accept={attachmentAccept} onChange={chooseFiles} />
              <button type="button" className="connect-tool-button" onClick={() => setAttachmentMenuOpen((current) => !current)} aria-label="Attach files or images"><Paperclip size={18} /></button>
              {attachmentMenuOpen && <div className="connect-attachment-menu"><button type="button" onClick={() => chooseAttachmentType("photo")}><Image size={17} /><span>Photo</span></button><button type="button" onClick={() => chooseAttachmentType("document")}><FileText size={17} /><span>Document</span></button><button type="button" onClick={() => chooseAttachmentType("audio")}><Mic size={17} /><span>Audio file</span></button></div>}
              <button type="button" className={`connect-tool-button ${recording ? "is-recording" : ""}`} onClick={startRecording} aria-label={recording ? "Stop voice recording" : "Record voice note"}><Mic size={18} /></button>
              <button type="button" className="connect-emoji-button" onClick={() => setEmojiOpen((current) => !current)} aria-label="Add emoji"><Smile size={19} /></button>
              <textarea
                rows="1"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Write a message…"
                maxLength="4000"
              />
              <button
                className="primary-button"
                disabled={(!body.trim() && !attachments.length) || busy || recording}
              >
                <Send size={18} />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
