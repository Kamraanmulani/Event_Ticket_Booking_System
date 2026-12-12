import mongoose from 'mongoose';

// Safe default so `npm test` works on a fresh clone without a .env file.
const TEST_URI = process.env.MONGODB_URI_TEST ?? 'mongodb://localhost:27017/event_booking_test';

beforeAll(async () => {
  await mongoose.connect(TEST_URI);
  // Unique indexes are built asynchronously by default; wait so duplicate-key tests are reliable.
  await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));
});

afterEach(async () => {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
});
