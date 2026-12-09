import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, FileImage, ImagePlus, Newspaper, Pencil, Plus, RefreshCw, Save, Send, Trash2, X } from 'lucide-react';
import LoadingState from '../components/LoadingState';
import { deleteData, getData, postFormData } from '../services/api';

const recordsOf = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : [];
const formatDate = (value) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value)) : 'Not published';
const excerpt = (post) => post.excerpt || (post.body ? `${post.body.slice(0, 170)}${post.body.length > 170 ? '…' : ''}` : 'No summary added.');

export default function AdminNewsPage() {
  const [view, setView] = useState('posts');
  const [posts, setPosts] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [cover, setCover] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPosts = async () => {
    setLoading(true); setError('');
    try { setPosts(recordsOf(await getData('/admin/news'))); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { void loadPosts(); }, []);

  const resetEditor = () => {
    setEditingPost(null); setTitle(''); setBody(''); setCover(null); setGallery([]); setError('');
  };
  const startCreate = () => { resetEditor(); setView('composer'); };
  const startEdit = async (id) => {
    setError(''); setSaving(true);
    try {
      const post = await getData(`/admin/news/${encodeURIComponent(id)}`);
      setEditingPost(post); setTitle(post.title || ''); setBody(post.body || ''); setCover(null); setGallery([]); setView('composer');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  const submit = async (status) => {
    setError(''); setMessage('');
    if (!title.trim() || !body.trim()) { setError('Add a title and description before saving the news.'); return; }
    if (status === 'published' && !cover && !editingPost?.thumbnail_url) { setError('Add a cover image before publishing.'); return; }
    if (gallery.length > 4) { setError('Select no more than four gallery photographs.'); return; }
    const form = new FormData();
    form.append('title', title.trim()); form.append('body', body.trim()); form.append('status', status);
    if (cover) form.append('cover_image', cover);
    gallery.slice(0, 4).forEach((file) => form.append('gallery_images[]', file));
    if (editingPost) form.append('_method', 'PATCH');
    setSaving(true);
    try {
      await postFormData(editingPost ? `/admin/news/${encodeURIComponent(editingPost.id)}` : '/admin/news', form);
      resetEditor(); await loadPosts(); setView('posts'); setMessage(status === 'published' ? 'News post published.' : 'News draft saved.');
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  const removePost = async (post) => {
    if (!window.confirm(`Delete “${post.title}”? This permanently removes the post and its uploaded images.`)) return;
    setError(''); setSaving(true);
    try { await deleteData(`/admin/news/${encodeURIComponent(post.id)}`); await loadPosts(); setMessage('News post deleted.'); }
    catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  const galleryNote = useMemo(() => editingPost && !gallery.length
    ? (editingPost.image_count ? `Current gallery: ${editingPost.image_count} photograph${editingPost.image_count === 1 ? '' : 's'} will be kept.` : 'No gallery photographs have been added yet.')
    : '', [editingPost, gallery.length]);

  if (loading && !posts) return <LoadingState label="Loading news updates..." />;
  return <div className="page-stack admin-news-page">
    <header className="page-heading"><div><p className="eyebrow">NEWSROOM</p><h1>{view === 'composer' ? (editingPost ? 'Edit news update' : 'Publish a news update') : 'News updates'}</h1><p>{view === 'composer' ? 'Write the story, add a cover image, and attach up to four photographs.' : 'Manage the same news posts used by the Zoe Soma public website.'}</p></div><div className="admin-news-actions"><button className="icon-button icon-button--outlined" onClick={loadPosts} aria-label="Refresh news"><RefreshCw size={18} /></button>{view === 'posts' ? <button className="primary-button" onClick={startCreate}><Plus size={17} /> New update</button> : <button className="secondary-button" onClick={() => { resetEditor(); setView('posts'); }}><X size={16} /> Cancel</button>}</div></header>
    {error && <div className="notice notice--error">{error}</div>}
    {message && <div className="notice notice--success">{message}<button className="notice-dismiss" onClick={() => setMessage('')} aria-label="Dismiss"><X size={15} /></button></div>}
    {view === 'posts' && <>
      {!posts?.length ? <section className="empty-state admin-news-empty"><Newspaper size={28} /><strong>No news yet.</strong><p>Publish an update and it will appear on the public website.</p><button className="primary-button" onClick={startCreate}><Plus size={16} /> Create first update</button></section> : <section className="admin-news-posts" aria-label="News posts">{posts.map((post) => <article className="admin-news-post" key={post.id}><div className="admin-news-post__image">{post.thumbnail_url ? <img src={post.thumbnail_url} alt="" /> : <FileImage size={26} />}</div><div className="admin-news-post__copy"><div className="admin-news-post__meta"><span className={`news-status news-status--${post.status}`}>{post.status}</span><span><CalendarDays size={13} /> {formatDate(post.published_at || post.created_at)}</span></div><h2>{post.title}</h2><p>{excerpt(post)}</p><small>{post.image_count || 0} gallery photograph{post.image_count === 1 ? '' : 's'}</small></div><div className="admin-news-post__actions"><button className="secondary-button" onClick={() => startEdit(post.id)} disabled={saving}><Pencil size={15} /> Edit</button><button className="danger-button" onClick={() => removePost(post)} disabled={saving}><Trash2 size={15} /> Delete</button></div></article>)}</section>}
    </>}
    {view === 'composer' && <section className="admin-news-composer"><div className="admin-news-form-card"><div className="admin-news-form-card__heading"><span className="stat-icon"><Newspaper size={20} /></span><div><h2>{editingPost ? 'Update the story' : 'News details'}</h2><p>Only published posts are visible to the public.</p></div></div><label className="admin-news-field"><span>Title</span><input maxLength={150} required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Write a clear news title" /></label><label className="admin-news-field"><span>Description</span><textarea rows={9} required value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write the full news description" /></label></div><div className="admin-news-form-card"><div className="admin-news-form-card__heading"><span className="stat-icon"><ImagePlus size={20} /></span><div><h2>News photographs</h2><p>Add one cover image and up to four gallery photographs.</p></div></div><label className="admin-news-upload"><span><FileImage size={18} /><strong>Cover image</strong><small>{cover?.name || (editingPost?.thumbnail_url ? 'Current cover will be kept' : 'Choose an image for the news card')}</small></span><input type="file" accept="image/*" onChange={(event) => setCover(event.target.files?.[0] || null)} /></label><label className="admin-news-upload"><span><ImagePlus size={18} /><strong>Gallery photographs</strong><small>{gallery.length ? `${gallery.length} selected` : galleryNote || 'Choose up to four photographs'}</small></span><input type="file" accept="image/*" multiple onChange={(event) => setGallery(Array.from(event.target.files || []))} /></label>{gallery.length > 4 && <p className="admin-news-file-warning">Only the first four photographs can be uploaded.</p>}</div><div className="admin-news-form-footer"><button className="secondary-button" onClick={() => submit('draft')} disabled={saving}><Save size={16} /> {saving ? 'Saving…' : 'Save draft'}</button><button className="primary-button" onClick={() => submit('published')} disabled={saving}><Send size={16} /> {saving ? 'Publishing…' : editingPost ? 'Update & publish' : 'Publish news'}</button></div></section>}
  </div>;
}
