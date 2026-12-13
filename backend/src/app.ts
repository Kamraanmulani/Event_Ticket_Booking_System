import cors from 'cors';
import express from 'express';
import { loadCorsOrigins } from './config/env';
import { createContainer } from './container';
import { authenticate } from './middleware/authenticate';
import { errorHandler } from './middleware/error-handler';
import { notFound } from './middleware/not-found';
import { createAuthRouter } from './routes/auth.routes';
import { createBookingRouter } from './routes/booking.routes';
import { createEventRouter } from './routes/event.routes';
import { healthRouter } from './routes/health.routes';

export function createApp() {
  const app = express();
  const { tokens, authController, eventController, bookingController } = createContainer();

  const authenticated = authenticate(tokens);

  // Before the routers, so preflight requests are answered without a token.
  app.use(cors({ origin: loadCorsOrigins() }));
  app.use(express.json());
  app.use('/api/health', healthRouter);
  app.use('/api/auth', createAuthRouter(authController));
  app.use('/api/events', createEventRouter(eventController, bookingController, authenticated));
  app.use('/api/bookings', createBookingRouter(bookingController, authenticated));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
