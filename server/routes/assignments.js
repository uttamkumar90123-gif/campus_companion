import express from 'express';
import Assignment from '../models/Assignment.js';
import { protect, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// GET /api/assignments
router.get('/', protect, async (_req, res) => {
  try {
    const assignments = await Assignment.find().sort({ deadline: 1 }).lean();
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load assignments', error: err.message });
  }
});

// POST /api/assignments (Faculty / Admin)
router.post('/', protect, requireRole('faculty', 'admin'), upload.single('file'), async (req, res) => {
  try {
    const { subjectCode, title, deadline } = req.body;
    if (!subjectCode || !title || !deadline) {
      return res.status(400).json({ message: 'subjectCode, title, and deadline are required' });
    }
    const fileName = req.file ? req.file.originalname : req.body.fileName || 'assignment.pdf';
    const fileUrl = req.file ? req.file.filename : fileName;

    const assignment = await Assignment.create({
      subjectCode,
      title,
      deadline: new Date(deadline),
      fileName,
      fileUrl,
      createdBy: req.user.rollOrId,
    });
    res.status(201).json(assignment);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create assignment', error: err.message });
  }
});

// POST /api/assignments/:id/submit
router.post('/:id/submit', protect, upload.single('submission'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }
    const fileName = req.file ? req.file.originalname : req.body.fileName || 'submission.pdf';
    const fileUrl = req.file ? req.file.filename : fileName;

    assignment.submissions.push({
      studentRoll: req.user.rollOrId,
      fileName,
      fileUrl,
      submittedAt: new Date(),
    });
    await assignment.save();
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ message: 'Submission failed', error: err.message });
  }
});

// DELETE /api/assignments/:id (Faculty / Admin)
router.delete('/:id', protect, requireRole('faculty', 'admin'), async (req, res) => {
  try {
    await Assignment.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete assignment', error: err.message });
  }
});

export default router;
