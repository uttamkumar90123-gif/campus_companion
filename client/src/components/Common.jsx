export function categoryStyle(category) {
  switch (category) {
    case 'Urgent':
      return { color: 'var(--red)', soft: 'var(--red-soft)' };
    case 'Exam':
      return { color: 'var(--indigo)', soft: 'var(--gold-soft)' };
    case 'Academic':
      return { color: 'var(--teal)', soft: 'var(--teal-soft)' };
    case 'Cultural':
      return { color: 'var(--purple)', soft: 'var(--purple-soft)' };
    case 'Placement':
      return { color: 'var(--gold)', soft: 'var(--gold-soft)' };
    default:
      return { color: 'var(--ink-soft)', soft: 'var(--line)' };
  }
}

export function relativeTime(isoString) {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const hours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function assignmentUrgency(deadlineIso) {
  const diffMs = new Date(deadlineIso).getTime() - Date.now();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  let label;
  if (hours <= 0) label = 'Due now';
  else if (hours < 24) label = `Due in ${hours}h`;
  else label = `Due in ${days} day${days === 1 ? '' : 's'}`;

  if (hours <= 24) {
    return { label, fg: 'var(--red)', bg: 'var(--red-soft)' };
  }
  if (days <= 4) {
    return { label, fg: '#8a5620', bg: 'var(--gold-soft)' };
  }
  return { label, fg: 'var(--teal)', bg: 'var(--teal-soft)' };
}

export function SpineCard({ spineColor = 'var(--teal)', children }) {
  return (
    <div className="spine-card">
      <div className="spine-card-bar" style={{ background: spineColor }} />
      <div className="spine-card-body">{children}</div>
    </div>
  );
}

export function TagPill({ text, fg, bg }) {
  return (
    <span className="tag-pill" style={{ color: fg, background: bg }}>
      {text}
    </span>
  );
}

export function SectionHeader({ title, actionLabel, onAction }) {
  return (
    <div className="section-header">
      <h3>{title}</h3>
      {actionLabel && (
        <button type="button" className="section-action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function EmptyNote({ message }) {
  return <div className="empty-note">{message}</div>;
}
