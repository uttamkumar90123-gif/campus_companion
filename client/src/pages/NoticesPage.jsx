import { useEffect, useMemo, useState } from 'react';
import { Paperclip, Plus, Search, Trash2, X } from 'lucide-react';
import { apiFetch, fileDownloadUrl } from '../api/client.js';
import { useApp } from '../context/AppContext.jsx';
import {
  EmptyNote,
  SpineCard,
  TagPill,
  categoryStyle,
  relativeTime,
} from '../components/Common.jsx';

const CATEGORIES = ['All', 'Urgent', 'Exam', 'Academic', 'Placement', 'Cultural'];

export default function NoticesPage() {
  const { user, showToast } = useApp();
  const [notices, setNotices] = useState([]);
  const [selectedCat, setSelectedCat] = useState('All');
  const [search, setSearch] = useState('');
  const [showPostModal, setShowPostModal] = useState(false);

  const canPost = user?.role === 'faculty' || user?.role === 'admin';

  function loadNotices() {
    return apiFetch('/notices')
      .then(setNotices)
      .catch((err) => showToast(err.message));
  }

  useEffect(() => {
    loadNotices();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((n) => {
      const catOk = selectedCat === 'All' || n.category === selectedCat;
      const qOk =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.body.toLowerCase().includes(q) ||
        (n.tag && n.tag.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [notices, selectedCat, search]);

  async function handleDelete(id) {
    try {
      await apiFetch(`/notices/${id}`, { method: 'DELETE' });
      setNotices((prev) => prev.filter((n) => n._id !== id));
      showToast('Notice removed.');
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Notices & events</h1>
          <p className="page-subtitle">Real-time campus announcements stored in MongoDB.</p>
        </div>
        {canPost && (
          <button type="button" className="btn-primary" onClick={() => setShowPostModal(true)}>
            <Plus size={16} />
            Post notice
          </button>
        )}
      </div>

      {/* Category chips + search */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 8,
          margin: '16px 0',
        }}
      >
        {CATEGORIES.map((cat) => {
          const active = cat === selectedCat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                border: `1px solid ${active ? 'var(--indigo)' : 'var(--line)'}`,
                background: active ? 'var(--indigo)' : 'var(--paper-raised)',
                color: active ? '#ffffff' : 'var(--ink-soft)',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {cat}
            </button>
          );
        })}

        <div className="search-wrap" style={{ width: 220, marginLeft: 'auto' }}>
          <Search size={16} className="search-icon" />
          <input
            className="input-field search-input"
            placeholder="Search notices…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingTop: 7, paddingBottom: 7 }}
          />
          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyNote message="No notices match your filters" />
      ) : (
        filtered.map((n) => {
          const { color, soft } = categoryStyle(n.category);
          return (
            <SpineCard key={n._id} spineColor={color}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div
                  className="font-display"
                  style={{ fontSize: 16, fontWeight: 600, color: 'var(--heading)' }}
                >
                  {n.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span className="font-mono" style={{ fontSize: 11, color: 'var(--ink-soft)' }}>
                    {relativeTime(n.timestamp)}
                  </span>
                  {canPost && (
                    <button
                      type="button"
                      onClick={() => handleDelete(n._id)}
                      title="Delete notice"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--ink-soft)',
                        cursor: 'pointer',
                        display: 'flex',
                        padding: 2,
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <p style={{ margin: '6px 0 10px', fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                {n.body}
              </p>

              <TagPill
                text={`${n.category.toUpperCase()} · ${n.tag || 'All'}`}
                fg={color}
                bg={soft}
              />

              {n.attachmentUrl && (
                <div style={{ marginTop: 10 }}>
                  <a
                    href={fileDownloadUrl(n.attachmentUrl)}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: 'var(--heading)',
                      textDecoration: 'none',
                    }}
                  >
                    <Paperclip size={14} />
                    {n.attachmentUrl}
                  </a>
                </div>
              )}
            </SpineCard>
          );
        })
      )}

      {showPostModal && (
        <PostNoticeModal
          onClose={() => setShowPostModal(false)}
          onCreated={() => {
            setShowPostModal(false);
            loadNotices();
            showToast('Notice published.');
          }}
        />
      )}
    </div>
  );
}

function PostNoticeModal({ onClose, onCreated }) {
  const { showToast } = useApp();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Academic');
  const [tag, setTag] = useState('All branches');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('body', body);
      formData.append('category', category);
      formData.append('tag', tag);
      if (file) formData.append('attachment', file);

      await apiFetch('/notices', { method: 'POST', body: formData });
      onCreated();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Publish notice</h3>
          <button type="button" className="icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            className="input-field"
            placeholder="Notice title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea
            className="input-field"
            rows={4}
            placeholder="Announcement details…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <select
              className="input-field"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              className="input-field"
              placeholder="Audience tag (e.g. 3rd Sem CSE)"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            />
          </div>
          <label style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
            Optional attachment:
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              style={{ display: 'block', marginTop: 4 }}
            />
          </label>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Publishing…' : 'Publish notice'}
          </button>
        </form>
      </div>
    </div>
  );
}
