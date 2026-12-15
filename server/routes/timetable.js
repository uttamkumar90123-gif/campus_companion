import express from 'express';
import TimetableSlot from '../models/TimetableSlot.js';
import RoomLocation from '../models/RoomLocation.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();
const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// GET /api/timetable?day=Mon&q=search
router.get('/', protect, async (req, res) => {
  try {
    const { day, q } = req.query;
    const filter = {};
    if (day && DAY_ORDER.includes(day)) {
      filter.day = day;
    }

    let slots = await TimetableSlot.find(filter).lean({ virtuals: true });

    if (q && q.trim()) {
      const query = q.trim().toLowerCase();
      slots = slots.filter(
        (s) =>
          s.courseName.toLowerCase().includes(query) ||
          s.courseCode.toLowerCase().includes(query) ||
          s.instructor.toLowerCase().includes(query) ||
          s.room.toLowerCase().includes(query)
      );
    }

    slots.sort((a, b) => {
      const dayCmp = DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day);
      if (dayCmp !== 0) return dayCmp;
      return a.startTime.localeCompare(b.startTime);
    });

    res.json(slots);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load timetable', error: err.message });
  }
});

// POST /api/timetable (Faculty / Admin)
router.post('/', protect, requireRole('faculty', 'admin'), async (req, res) => {
  try {
    const slot = await TimetableSlot.create(req.body);
    res.status(201).json(slot.toJSON());
  } catch (err) {
    res.status(400).json({ message: 'Failed to create slot', error: err.message });
  }
});

// DELETE /api/timetable/:id (Admin)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await TimetableSlot.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete slot', error: err.message });
  }
});

// GET /api/timetable/locations/:room
router.get('/locations/:room', protect, async (req, res) => {
  try {
    const room = decodeURIComponent(req.params.room);
    const location = await RoomLocation.findOne({ room }).lean();
    if (!location) {
      return res.json({ found: false, room });
    }
    return res.json({ found: true, ...location });
  } catch (err) {
    res.status(500).json({ message: 'Failed to lookup room', error: err.message });
  }
});

// GET /api/timetable/reminders
router.get('/reminders', protect, async (req, res) => {
  const remindersObj = Object.fromEntries(req.user.reminders || new Map());
  res.json(remindersObj);
});

// PUT /api/timetable/reminders/:slotKey
router.put('/reminders/:slotKey', protect, async (req, res) => {
  try {
    const slotKey = decodeURIComponent(req.params.slotKey);
    const minutes = Number(req.body.minutes);
    if (![5, 10, 15, 30].includes(minutes)) {
      return res.status(400).json({ message: 'Reminder must be 5, 10, 15, or 30 minutes' });
    }
    req.user.reminders.set(slotKey, minutes);
    await req.user.save();
    res.json(Object.fromEntries(req.user.reminders));
  } catch (err) {
    res.status(500).json({ message: 'Failed to save reminder', error: err.message });
  }
});

// DELETE /api/timetable/reminders/:slotKey
router.delete('/reminders/:slotKey', protect, async (req, res) => {
  try {
    const slotKey = decodeURIComponent(req.params.slotKey);
    req.user.reminders.delete(slotKey);
    await req.user.save();
    res.json(Object.fromEntries(req.user.reminders));
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove reminder', error: err.message });
  }
});

export default router;
