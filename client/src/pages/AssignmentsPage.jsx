import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Plus, Upload, X } from 'lucide-react';
import { apiFetch, fileDownloadUrl } from '../api/client.js';
import { useApp } from '../context/AppContext.jsx';
import { EmptyNote, TagPill, assignmentUrgency } from '../components/Common.jsx';

export default function AssignmentsPage() {
  const { user, showToast } = useApp();
  const [assignments, setAssignments] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [submitTarget, setSubmitTarget] = useState(null);

  const canManage = user?.role === 'faculty' || user?.role === 'admin';

  function loadAssignments() {
    apiFetch('/assignments')
      .then(setAssignments)
      .catch((err) => showToast(err.message));
  }

  useEffect(() => {
    loadAssignments();
  }, []);

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Assignments & resources</h1>
          <p className="page-subtitle">Deadlines, submissions, and reference material.</p>
        </div>
        {canManage && (
          <button type="button" className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} />
            New assignment
          </button>
        )}
      </div>

      <div style={{ marginTop: 16 }}>
        {assignments.length === 0 ? (
          <EmptyNote message="No assignments right now" />
        ) : (
          assignments.map((a) => {
            const { label, fg, bg } = assignmentUrgency(a.deadline);
            const submittedByUser = a.submissions?.some(
              (s) => s.studentRoll === user?.rollOrId
            );

            return (
              <div
                key={a._id}
                className="flat-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div
                    className="font-display"
                    style={{ fontSize: 15.5, fontWeight: 600, color: 'var(--heading)' }}
                  >
                    {a.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                    {a.subjectCode} · {a.fileName}
                    {canManage && a.submissions?.length > 0
                      ? ` · ${a.submissions.length} submission(s)`
                      : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <TagPill text={label} fg={fg} bg={bg} />

                  <a
                    href={fileDownloadUrl(a.fileUrl || a.fileName)}
                    download={a.fileName}
                    className="btn-outline"
                    style={{ textDecoration: 'none' }}
                  >
                    <Download size={14} />
                    Download
                  </a>

                  {user?.role === 'student' && (
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setSubmitTarget(a)}
                      style={{
                        borderColor: submittedByUser ? 'var(--teal)' : 'var(--gold)',
                        color: submittedByUser ? 'var(--teal)' : 'var(--gold)',
                      }}
                    >
                      {submittedByUser ? <CheckCircle2 size={14} /> : <Upload size={14} />}
                      {submittedByUser ? 'Submitted' : 'Submit'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {showCreate && (
        <CreateAssignmentModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            loadAssignments();
            showToast('Assignment posted.');
          }}
        />
      )}

      {submitTarget && (
        <SubmitAssignmentModal
          assignment={submitTarget}
          onClose={() => setSubmitTarget(null)}
          onSubmitted={() => {
            setSubmitTarget(null);
            loadAssignments();
            showToast(`Submitted ${submitTarget.title}.`);
          }}
        />
      )}
    </div>
  );
}

function CreateAssignmentModal({ onClose, onCreated }) {
  const { showToast } = useApp();
  const [subjectCode, setSubjectCode] = useState('');
  const [title, setTitle] = useState('');
  const [deadline, setDeadline] = useState('');
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('subjectCode', subjectCode);
      formData.append('title', title);
      formData.append('deadline', deadline);
      if (file) formData.append('file', file);

      await apiFetch('/assignments', { method: 'POST', body: formData });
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
          <h3 className="modal-title">New assignment</h3>
          <button type="button" className="icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            className="input-field"
            placeholder="Subject code (e.g. CS301)"
            value={subjectCode}
            onChange={(e) => setSubjectCode(e.target.value)}
            required
          />
          <input
            className="input-field"
            placeholder="Assignment title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <label style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
            Deadline:
            <input
              type="datetime-local"
              className="input-field"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
              style={{ marginTop: 4 }}
            />
          </label>
          <label style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
            Resource file (PDF / doc):
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              style={{ display: 'block', marginTop: 4 }}
            />
          </label>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Posting…' : 'Post assignment'}
          </button>
        </form>
      </div>
    </div>
  );
}

function SubmitAssignmentModal({ assignment, onClose, onSubmitted }) {
  const { showToast } = useApp();
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!file) {
      showToast('Please select a file to upload.');
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('submission', file);
      await apiFetch(`/assignments/${assignment._id}/submit`, {
        method: 'POST',
        body: formData,
      });
      onSubmitted();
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
          <h3 className="modal-title">Submit {assignment.subjectCode}</h3>
          <button type="button" className="icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--ink-soft)' }}>
          {assignment.title}
        </p>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Uploading…' : 'Upload submission'}
          </button>
        </form>
      </div>
    </div>
  );
}
