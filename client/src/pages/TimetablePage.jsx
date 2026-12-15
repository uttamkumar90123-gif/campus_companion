import { useEffect, useMemo, useState } from 'react';
import { Bell, BellRing, MapPin, Plus, Search, X } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useApp } from '../context/AppContext.jsx';
import { EmptyNote, SpineCard, TagPill } from '../components/Common.jsx';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const REMINDER_OPTIONS = [5, 10, 15, 30];

export default function TimetablePage() {
  const { user, showToast } = useApp();
  const [slots, setSlots] = useState([]);
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [search, setSearch] = useState('');
  const [reminders, setReminders] = useState({});
  const [locationModal, setLocationModal] = useState(null); // { room, loading, data }
  const [reminderSlot, setReminderSlot] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const canManage = user?.role === 'faculty' || user?.role === 'admin';

  async function loadData() {
    const [slotData, reminderData] = await Promise.all([
      apiFetch('/timetable'),
      apiFetch('/timetable/reminders'),
    ]);
    setSlots(slotData);
    setReminders(reminderData);
  }

  useEffect(() => {
    loadData().catch((err) => showToast(err.message));
  }, []);

  const isSearching = search.trim().length > 0;

  const visibleSlots = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return slots.filter((s) => s.day === selectedDay);
    }
    return slots.filter(
      (s) =>
        s.courseName.toLowerCase().includes(q) ||
        s.courseCode.toLowerCase().includes(q) ||
        s.instructor.toLowerCase().includes(q) ||
        s.room.toLowerCase().includes(q)
    );
  }, [slots, selectedDay, search]);

  async function openLocation(room) {
    setLocationModal({ room, loading: true, data: null });
    try {
      const data = await apiFetch(`/timetable/locations/${encodeURIComponent(room)}`);
      setLocationModal({ room, loading: false, data });
    } catch {
      setLocationModal({ room, loading: false, data: { found: false } });
    }
  }

  async function setSlotReminder(slot, minutes) {
    try {
      const updated = await apiFetch(
        `/timetable/reminders/${encodeURIComponent(slot.slotKey)}`,
        {
          method: 'PUT',
          body: JSON.stringify({ minutes }),
        }
      );
      setReminders(updated);
      setReminderSlot(null);
      showToast(`Reminder set: ${minutes} min before ${slot.courseName} (${slot.startTime}).`);
    } catch (err) {
      showToast(err.message);
    }
  }

  async function clearSlotReminder(slot) {
    try {
      const updated = await apiFetch(
        `/timetable/reminders/${encodeURIComponent(slot.slotKey)}`,
        { method: 'DELETE' }
      );
      setReminders(updated);
      setReminderSlot(null);
      showToast(`Reminder removed for ${slot.courseName}.`);
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Timetable</h1>
          <p className="page-subtitle">Synced with MongoDB — search across the full week or set reminders.</p>
        </div>
        {canManage && (
          <button type="button" className="btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            Add class
          </button>
        )}
      </div>

      {/* Search bar */}
      <div className="search-wrap" style={{ marginTop: 16 }}>
        <Search size={17} className="search-icon" />
        <input
          className="input-field search-input"
          placeholder="Search by subject, faculty, or room…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {isSearching && (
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

      {/* Day tabs */}
      <div
        style={{
          display: 'flex',
          borderBottom: '1px solid var(--line)',
          marginTop: 14,
          marginBottom: 16,
          opacity: isSearching ? 0.35 : 1,
          pointerEvents: isSearching ? 'none' : 'auto',
          overflowX: 'auto',
        }}
      >
        {DAYS.map((day) => {
          const active = day === selectedDay;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: active ? '2px solid var(--gold)' : '2px solid transparent',
                padding: '10px 14px',
                fontWeight: 600,
                fontSize: 13.5,
                color: active ? 'var(--heading)' : 'var(--ink-soft)',
                cursor: 'pointer',
              }}
            >
              {day}
            </button>
          );
        })}
      </div>

      {isSearching && (
        <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', fontWeight: 600, marginBottom: 10 }}>
          {visibleSlots.length} result{visibleSlots.length === 1 ? '' : 's'} across the week
        </div>
      )}

      {visibleSlots.length === 0 ? (
        <EmptyNote
          message={
            isSearching
              ? 'No classes match your search'
              : `No classes scheduled for ${selectedDay}`
          }
        />
      ) : (
        visibleSlots.map((slot, index) => {
          const reminderMins = reminders[slot.slotKey];
          const hasReminder = Boolean(reminderMins);
          const isNow = !isSearching && selectedDay === 'Mon' && index === 0;
          const showDayHeader =
            isSearching && (index === 0 || visibleSlots[index - 1].day !== slot.day);
          const spineColor = isNow || hasReminder ? 'var(--gold)' : 'var(--teal)';

          return (
            <div key={slot._id || slot.slotKey}>
              {showDayHeader && (
                <div
                  className="font-display"
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--gold)',
                    margin: `${index === 0 ? 0 : 12}px 0 8px`,
                    letterSpacing: '0.4px',
                  }}
                >
                  {slot.day}
                </div>
              )}

              <SpineCard spineColor={spineColor}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                  <div
                    className="font-mono"
                    style={{
                      width: 68,
                      fontSize: 12,
                      color: 'var(--ink-soft)',
                      lineHeight: 1.35,
                      flexShrink: 0,
                    }}
                  >
                    {slot.startTime}
                    <br />–{slot.endTime}
                  </div>

                  <div style={{ flex: 1, minWidth: 180 }}>
                    <div
                      className="font-display"
                      style={{
                        fontSize: 16,
                        fontWeight: 600,
                        color: 'var(--heading)',
                      }}
                    >
                      {slot.courseName}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginTop: 4,
                        fontSize: 12.5,
                        color: 'var(--ink-soft)',
                      }}
                    >
                      <span>
                        {slot.room} · {slot.instructor}
                      </span>
                      <button
                        type="button"
                        onClick={() => openLocation(slot.room)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: 'var(--heading)',
                          fontSize: 11.5,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          textDecoration: 'underline',
                          cursor: 'pointer',
                        }}
                      >
                        <MapPin size={12} />
                        View location
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: 6,
                    }}
                  >
                    <TagPill text={slot.courseCode} fg="var(--teal)" bg="var(--teal-soft)" />
                    <button
                      type="button"
                      onClick={() => setReminderSlot(slot)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '4px 10px',
                        borderRadius: 20,
                        border: `1px solid ${hasReminder ? 'var(--gold)' : 'var(--line)'}`,
                        background: hasReminder ? 'var(--gold)' : 'transparent',
                        color: hasReminder ? '#ffffff' : 'var(--ink-soft)',
                        fontSize: 10.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {hasReminder ? <BellRing size={12} /> : <Bell size={12} />}
                      {hasReminder ? `${reminderMins} min` : 'Set reminder'}
                    </button>
                  </div>
                </div>
              </SpineCard>
            </div>
          );
        })
      )}

      {/* Room Location Modal */}
      {locationModal && (
        <div className="modal-backdrop" onClick={() => setLocationModal(null)}>
          <div className="modal-card" style={{ maxWidth: 350 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={18} color="var(--gold)" />
                <h3 className="modal-title">{locationModal.room}</h3>
              </div>
              <button type="button" className="icon-close" onClick={() => setLocationModal(null)}>
                <X size={18} />
              </button>
            </div>

            {locationModal.loading ? (
              <p style={{ color: 'var(--ink-soft)', fontSize: 13.5 }}>Looking up room…</p>
            ) : !locationModal.data?.found ? (
              <p style={{ color: 'var(--ink-soft)', fontSize: 13.5 }}>
                Location details coming soon for this room.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <LocationRow label="Building / Block" value={locationModal.data.building} />
                <LocationRow label="Floor" value={locationModal.data.floor} />
                <LocationRow label="Room" value={locationModal.data.roomNumber} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reminder Modal */}
      {reminderSlot && (
        <div className="modal-backdrop" onClick={() => setReminderSlot(null)}>
          <div className="modal-card" style={{ maxWidth: 360 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="modal-title">Remind me before {reminderSlot.courseName}</h3>
                <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                  {reminderSlot.startTime} · {reminderSlot.room}
                </div>
              </div>
              <button type="button" className="icon-close" onClick={() => setReminderSlot(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {REMINDER_OPTIONS.map((mins) => {
                const selected = reminders[reminderSlot.slotKey] === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setSlotReminder(reminderSlot, mins)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      border: `1px solid ${selected ? 'var(--gold)' : 'var(--line)'}`,
                      borderRadius: 4,
                      background: selected ? 'var(--gold-soft)' : 'var(--paper)',
                      color: 'var(--ink)',
                      fontWeight: selected ? 600 : 400,
                      fontSize: 14,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        border: `2px solid ${selected ? 'var(--gold)' : 'var(--ink-soft)'}`,
                        background: selected ? 'var(--gold)' : 'transparent',
                      }}
                    />
                    {mins} min before
                  </button>
                );
              })}
            </div>

            {reminders[reminderSlot.slotKey] && (
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
                <button
                  type="button"
                  className="btn-danger-link"
                  onClick={() => clearSlotReminder(reminderSlot)}
                >
                  Remove reminder
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showAddModal && (
        <AddSlotModal
          defaultDay={selectedDay}
          onClose={() => setShowAddModal(false)}
          onCreated={() => {
            setShowAddModal(false);
            loadData();
            showToast('Class slot added to timetable.');
          }}
        />
      )}
    </div>
  );
}

function LocationRow({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      <div style={{ width: 120, fontSize: 12, fontWeight: 600, color: 'var(--ink-soft)' }}>
        {label}
      </div>
      <div style={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: 'var(--heading)' }}>
        {value}
      </div>
    </div>
  );
}

function AddSlotModal({ defaultDay, onClose, onCreated }) {
  const { showToast } = useApp();
  const [form, setForm] = useState({
    day: defaultDay,
    startTime: '15:00',
    endTime: '16:00',
    courseCode: '',
    courseName: '',
    room: 'Room 214',
    instructor: '',
  });
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/timetable', {
        method: 'POST',
        body: JSON.stringify(form),
      });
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
          <h3 className="modal-title">Add timetable slot</h3>
          <button type="button" className="icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <select
            className="input-field"
            value={form.day}
            onChange={(e) => setForm({ ...form, day: e.target.value })}
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input-field"
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              placeholder="Start (09:00)"
              required
            />
            <input
              className="input-field"
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              placeholder="End (10:00)"
              required
            />
          </div>
          <input
            className="input-field"
            value={form.courseCode}
            onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
            placeholder="Course code (e.g. CS309)"
            required
          />
          <input
            className="input-field"
            value={form.courseName}
            onChange={(e) => setForm({ ...form, courseName: e.target.value })}
            placeholder="Course name"
            required
          />
          <input
            className="input-field"
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
            placeholder="Room (e.g. Room 214)"
            required
          />
          <input
            className="input-field"
            value={form.instructor}
            onChange={(e) => setForm({ ...form, instructor: e.target.value })}
            placeholder="Instructor"
            required
          />
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save slot'}
          </button>
        </form>
      </div>
    </div>
  );
}
