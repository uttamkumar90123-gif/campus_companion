import mongoose from 'mongoose';

const roomLocationSchema = new mongoose.Schema(
  {
    room: { type: String, required: true, unique: true, trim: true },
    building: { type: String, required: true, trim: true },
    floor: { type: String, required: true, trim: true },
    roomNumber: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('RoomLocation', roomLocationSchema);
