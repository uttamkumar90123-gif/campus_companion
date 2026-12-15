import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    studentRoll: { type: String, required: true },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const assignmentSchema = new mongoose.Schema(
  {
    subjectCode: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    deadline: { type: Date, required: true },
    fileName: { type: String, required: true, trim: true },
    fileUrl: { type: String, default: null },
    createdBy: { type: String, default: 'Faculty' },
    submissions: { type: [submissionSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Assignment', assignmentSchema);
