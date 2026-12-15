import express from 'express';
import Faculty from '../models/Faculty.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/faculty?q=search
router.get('/', protect, async (req, res) => {
  try {
    const { q } = req.query;
    let members = await Faculty.find().sort({ name: 1 }).lean();

    if (q && q.trim()) {
      const query = q.trim().toLowerCase();
      members = members.filter(
        (f) =>
          f.name.toLowerCase().includes(query) ||
          f.department.toLowerCase().includes(query) ||
          f.courseTaught.toLowerCase().includes(query)
      );
    }

    res.json(members);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load faculty directory', error: err.message });
  }
});

// POST /api/faculty (Admin)
router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const member = await Faculty.create(req.body);
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ message: 'Failed to add faculty member', error: err.message });
  }
});

export default router;
