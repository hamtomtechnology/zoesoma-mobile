import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Copy,
  Edit3,
  Globe2,
  GraduationCap,
  MessageCircle,
  Reply,
  Send,
  Trash2,
  UsersRound,
} from "lucide-react";
import LoadingState from "../components/LoadingState";
import { deleteData, getData, patchData, postData } from "../services/api";
import { useAuthStore } from "../store/authStore";

const rows = (value) =>
  Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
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
const initials = (value = "") =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "ZS";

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
  const touchStart = useRef(null);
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
      setMessages(
        rows(
          await getData(
            `/connect/communities/${encodeURIComponent(
              community.slug
            )}/messages?per_page=100`
          )
        )
      );
    } catch (exception) {
      setError(exception.message || "Conversation could not be opened.");
    }
  };
  const send = async (event) => {
    event.preventDefault();
    if (!selected || !body.trim() || busy) return;
    setBusy(true);
    try {
      const data = editing
        ? await patchData(`/connect/messages/${editing.id}`, {
            body: body.trim(),
          })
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
      setBody("");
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
      setReactionId(null);
    } catch (exception) {
      setError(exception.message || "Reaction could not be saved.");
    }
  };
  useEffect(() => {
    void load();
  }, []);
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
              className={`connect-message-list connect-message-list--${selected.slug}`}
            >
              {messages.map((message) => {
                const mine = message.sender?.id === user?.id;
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
                        {[...reactions, ...(moreReactionId === message.id ? moreReactions : [])].map((emoji) => (
                          <button
                            type="button"
                            key={emoji}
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
              <textarea
                rows="1"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Write a message…"
                maxLength="4000"
              />
              <button
                className="primary-button"
                disabled={!body.trim() || busy}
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
