import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    rollOrId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'faculty', 'admin'],
      default: 'student',
    },
    branch: {
      type: String,
      default: 'CSE',
    },
    semester: {
      type: Number,
      default: 5,
    },
    // Keyed by TimetableSlot slotKey ("Mon-09:00-CS301") -> lead minutes (5, 10, 15, 30)
    reminders: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
