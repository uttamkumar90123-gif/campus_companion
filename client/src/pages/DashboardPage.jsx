import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import { useApp } from '../context/AppContext.jsx';
import {
  EmptyNote,
  SectionHeader,
  SpineCard,
  categoryStyle,
  relativeTime,
} from '../components/Common.jsx';

export default function DashboardPage() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [todaySlots, setTodaySlots] = useState([]);
  const [notices, setNotices] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  useEffect(() => {
    Promise.all([
      apiFetch('/timetable?day=Mon'),
      apiFetch('/notices'),
      apiFetch('/assignments'),
    ])
      .then(([slots, noticeList, assignmentList]) => {
        setTodaySlots(slots);
        setNotices(noticeList);
        setAssignments(assignmentList);
      })
      .finally(() => setLoading(false));
  }, []);

  const nextSlot = todaySlots[0];

  return (
    <div className="page-container">
      <h1 className="page-title">Good to see you, {user?.rollOrId || 'there'}</h1>
      <p className="page-subtitle">{todayFormatted}</p>

      {/* Stat row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 12,
          margin: '20px 0 24px',
        }}
      >
        <StatBox number={loading ? '—' : todaySlots.length} label="Classes today" />
        <StatBox number={loading ? '—' : notices.length} label="New notices" />
        <StatBox number={loading ? '—' : assignments.length} label="Due this week" />
      </div>

      {/* Next up */}
      <SectionHeader
        title="Next up"
        actionLabel="Full timetable"
        onAction={() => navigate('/timetable')}
      />
      {loading ? (
        <div className="flat-card">Loading schedule…</div>
      ) : !nextSlot ? (
        <EmptyNote message="No more classes today" />
      ) : (
        <SpineCard spineColor="var(--gold)">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                background: 'var(--indigo)',
                padding: '8px 11px',
                textAlign: 'center',
                flexShrink: 0,
              }}
            >
              <div className="font-mono" style={{ color: '#ffffff', fontSize: 13 }}>
                {nextSlot.startTime}
              </div>
              <div
                style={{
                  color: 'var(--gold)',
                  fontSize: 9,
                  letterSpacing: '0.4px',
                  fontWeight: 600,
                }}
              >
                START
              </div>
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                className="font-display"
                style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: 'var(--heading)',
                }}
              >
                {nextSlot.courseName}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                {nextSlot.courseCode} · {nextSlot.room} · {nextSlot.instructor}
              </div>
            </div>
          </div>
        </SpineCard>
      )}

      {/* Latest notices */}
      <div style={{ marginTop: 24 }}>
        <SectionHeader
          title="Latest notices"
          actionLabel="See all"
          onAction={() => navigate('/notices')}
        />
        {notices.slice(0, 3).map((n) => {
          const { color } = categoryStyle(n.category);
          return (
            <div
              key={n._id}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: color,
                  marginTop: 6,
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--ink)' }}>
                  {n.title}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                  {n.tag} · {relativeTime(n.timestamp)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatBox({ number, label }) {
  return (
    <div
      style={{
        background: 'var(--paper-raised)',
        border: '1px solid var(--line)',
        borderRadius: 2,
        padding: '12px 14px',
      }}
    >
      <div
        style={{
          height: 3,
          width: 28,
          background: 'var(--gold)',
          marginBottom: 8,
        }}
      />
      <div
        className="font-display"
        style={{
          fontSize: 24,
          fontWeight: 600,
          color: 'var(--heading)',
          lineHeight: 1.15,
        }}
      >
        {number}
      </div>
      <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', marginTop: 3 }}>{label}</div>
    </div>
  );
}
