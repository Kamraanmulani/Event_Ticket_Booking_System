import mongoose from 'mongoose';
import { loadSeedConfig, loadServerConfig } from '../config/env';
import { seedDatabase } from './seed-database';

async function run() {
  const config = loadSeedConfig();
  await mongoose.connect(loadServerConfig().mongoUri);
  await seedDatabase(config);
  console.log(`Seeded sample events, admin ${config.admin.email} and ${config.demoUser.email}`);
}

run()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
