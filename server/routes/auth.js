import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

function formatUser(user) {
  return {
    id: user._id,
    rollOrId: user.rollOrId,
    name: user.name,
    role: user.role,
    branch: user.branch,
    semester: user.semester,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { rollOrId, name, password, role = 'student', branch = 'CSE', semester = 5 } = req.body;
    if (!rollOrId || !password) {
      return res.status(400).json({ message: 'Roll number / staff ID and password are required' });
    }
    const normalizedId = rollOrId.trim().toUpperCase();
    const existing = await User.findOne({ rollOrId: normalizedId });
    if (existing) {
      return res.status(409).json({ message: 'Account with this ID already exists' });
    }

    const allowedRole = ['student', 'faculty', 'admin'].includes(role) ? role : 'student';
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      rollOrId: normalizedId,
      name: (name || normalizedId).trim(),
      passwordHash,
      role: allowedRole,
      branch,
      semester,
    });

    const token = signToken(user);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { rollOrId, password } = req.body;
    if (!rollOrId || !rollOrId.trim()) {
      return res.status(400).json({ message: 'Roll number or staff ID is required' });
    }

    const normalizedId = rollOrId.trim().toUpperCase();
    const user = await User.findOne({ rollOrId: normalizedId });

    if (!user || !password) {
      return res.status(401).json({ message: 'Invalid roll number / staff ID or password' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid roll number / staff ID or password' });
    }

    const token = signToken(user);
    return res.json({ token, user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ user: formatUser(req.user) });
});

export default router;
