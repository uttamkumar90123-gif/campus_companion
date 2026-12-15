import 'dotenv/config';
import mongoose from 'mongoose';
import { seedIfEmpty } from './seedData.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus_companion';

async function main() {
  await mongoose.connect(MONGO_URI);
  await seedIfEmpty({ force: true });
  console.log('Seeded Campus Companion MongoDB database successfully.');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
