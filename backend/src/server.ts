import mongoose from 'mongoose';
import { createApp } from './app';
import { loadServerConfig } from './config/env';

async function start() {
  const { port, mongoUri } = loadServerConfig();
  // Fails on bad configuration before anything listens.
  const app = createApp();

  // Connect first so the server never accepts requests it cannot serve.
  await mongoose.connect(mongoUri);
  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start the server:', error.message);
  process.exit(1);
});
