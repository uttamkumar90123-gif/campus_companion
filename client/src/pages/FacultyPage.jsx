import { useEffect, useMemo, useState } from 'react';
import { Mail, Phone, Plus, Search, X } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useApp } from '../context/AppContext.jsx';
import { EmptyNote } from '../components/Common.jsx';

function getInitials(name) {
  const cleaned = name.replace(/^(Dr\.|Prof\.|Ms\.|Mr\.)\s*/i, '');
  return cleaned
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => (p[0] ? p[0].toUpperCase() : ''))
    .join('');
}

export default function FacultyPage() {
  const { user, showToast } = useApp();
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const isAdmin = user?.role === 'admin';

  function loadFaculty() {
    apiFetch('/faculty')
      .then(setMembers)
      .catch((err) => showToast(err.message));
  }

  useEffect(() => {
    loadFaculty();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        f.courseTaught.toLowerCase().includes(q)
    );
  }, [members, search]);

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Faculty directory</h1>
          <p className="page-subtitle">Tap to call or email directly.</p>
        </div>
        {isAdmin && (
          <button type="button" className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} />
            Add faculty
          </button>
        )}
      </div>

      <div className="search-wrap" style={{ margin: '16px 0' }}>
        <Search size={17} className="search-icon" />
        <input
          className="input-field search-input"
          placeholder="Search by name, department, or course…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            type="button"
            className="search-clear"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyNote message="No faculty match your search" />
      ) : (
        filtered.map((member) => (
          <div
            key={member._id}
            className="flat-card"
            style={{ display: 'flex', alignItems: 'center', gap: 14 }}
          >
            <div
              className="font-display"
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                background: 'var(--indigo)',
                color: 'var(--gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: 15,
                flexShrink: 0,
              }}
            >
              {getInitials(member.name)}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                className="font-display"
                style={{ fontSize: 15.5, fontWeight: 600, color: 'var(--heading)' }}
              >
                {member.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                {member.department} · {member.designation} · teaches {member.courseTaught}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{member.cabin}</div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <a
                href={`tel:${member.phone}`}
                title={`Call ${member.phone}`}
                style={circleActionStyle}
              >
                <Phone size={16} />
              </a>
              <a
                href={`mailto:${member.email}`}
                title={`Email ${member.email}`}
                style={circleActionStyle}
              >
                <Mail size={16} />
              </a>
            </div>
          </div>
        ))
      )}

      {showAdd && (
        <AddFacultyModal
          onClose={() => setShowAdd(false)}
          onCreated={() => {
            setShowAdd(false);
            loadFaculty();
            showToast('Faculty member added.');
          }}
        />
      )}
    </div>
  );
}

const circleActionStyle = {
  width: 36,
  height: 36,
  borderRadius: '50%',
  border: '1px solid var(--line)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'var(--heading)',
  textDecoration: 'none',
};

function AddFacultyModal({ onClose, onCreated }) {
  const { showToast } = useApp();
  const [form, setForm] = useState({
    name: '',
    department: '',
    designation: 'Assistant Professor',
    courseTaught: '',
    cabin: '',
    email: '',
    phone: '',
  });
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/faculty', { method: 'POST', body: JSON.stringify(form) });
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
          <h3 className="modal-title">Add faculty member</h3>
          <button type="button" className="icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input className="input-field" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input className="input-field" placeholder="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} required />
          <input className="input-field" placeholder="Designation" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} required />
          <input className="input-field" placeholder="Course taught" value={form.courseTaught} onChange={(e) => setForm({ ...form, courseTaught: e.target.value })} required />
          <input className="input-field" placeholder="Cabin location" value={form.cabin} onChange={(e) => setForm({ ...form, cabin: e.target.value })} required />
          <input className="input-field" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <input className="input-field" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save member'}
          </button>
        </form>
      </div>
    </div>
  );
}
