import express from 'express';
import { healthRouter } from './routes/health.routes';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use('/api/health', healthRouter);

  return app;
}
