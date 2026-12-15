import express from 'express';
import Notice from '../models/Notice.js';
import { protect, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// GET /api/notices?category=Exam&q=search
router.get('/', protect, async (req, res) => {
  try {
    const { category, q } = req.query;
    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }

    let notices = await Notice.find(filter).sort({ timestamp: -1 }).lean();

    if (q && q.trim()) {
      const query = q.trim().toLowerCase();
      notices = notices.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.body.toLowerCase().includes(query) ||
          (n.tag && n.tag.toLowerCase().includes(query))
      );
    }

    res.json(notices);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load notices', error: err.message });
  }
});

// POST /api/notices (Faculty / Admin)
router.post('/', protect, requireRole('faculty', 'admin'), upload.single('attachment'), async (req, res) => {
  try {
    const { title, body, category = 'Academic', tag = 'All branches' } = req.body;
    if (!title || !body) {
      return res.status(400).json({ message: 'Title and body are required' });
    }
    const attachmentUrl = req.file ? req.file.filename : req.body.attachmentUrl || null;
    const notice = await Notice.create({
      title,
      body,
      category,
      tag,
      attachmentUrl,
      timestamp: new Date(),
      createdBy: req.user.rollOrId,
    });
    res.status(201).json(notice);
  } catch (err) {
    res.status(400).json({ message: 'Failed to publish notice', error: err.message });
  }
});

// DELETE /api/notices/:id (Faculty / Admin)
router.delete('/:id', protect, requireRole('faculty', 'admin'), async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete notice', error: err.message });
  }
});

export default router;
