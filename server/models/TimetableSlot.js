import mongoose from 'mongoose';

const timetableSlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      required: true,
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    courseCode: { type: String, required: true, trim: true },
    courseName: { type: String, required: true, trim: true },
    room: { type: String, required: true, trim: true },
    instructor: { type: String, required: true, trim: true },
    branch: { type: String, default: 'CSE' },
    semester: { type: Number, default: 5 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

timetableSlotSchema.virtual('slotKey').get(function () {
  return `${this.day}-${this.startTime}-${this.courseCode}`;
});

export default mongoose.model('TimetableSlot', timetableSlotSchema);
