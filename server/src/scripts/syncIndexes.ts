/**
 * Creates the missing database indexes (never drops any) and gives older booking requests their
 * reference codes. Run it once after the first deploy and after a schema change:
 *   npm run sync-indexes --workspace server
 */
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import '../models/index.js';
import { BookingRequestModel } from '../models/BookingRequest.js';
import { BookingsService } from '../services/bookings.service.js';

async function main(): Promise<void> {
  await connectDatabase();
  try {
    const fixed = await BookingsService.backfillLegacyReferenceCodes();
    console.log(`Booking requests given a reference code: ${fixed}`);
    await BookingRequestModel.syncIndexes();
    for (const model of Object.values(mongoose.models)) {
      await model.createIndexes();
      console.log(`Indexes ready: ${model.modelName}`);
    }
  } finally {
    await disconnectDatabase();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
