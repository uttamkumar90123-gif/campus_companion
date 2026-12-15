import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Academic', 'Exam', 'Cultural', 'Placement', 'Urgent'],
      default: 'Academic',
    },
    tag: { type: String, default: 'All branches', trim: true },
    attachmentUrl: { type: String, default: null },
    timestamp: { type: Date, default: Date.now },
    createdBy: { type: String, default: 'Admin' },
  },
  { timestamps: true }
);

export default mongoose.model('Notice', noticeSchema);
