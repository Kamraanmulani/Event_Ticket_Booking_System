import express from 'express';
import { loadJwtConfig } from './config/env';
import { AuthController } from './controllers/auth.controller';
import { EventController } from './controllers/event.controller';
import { authenticate } from './middleware/authenticate';
import { errorHandler } from './middleware/error-handler';
import { notFound } from './middleware/not-found';
import { MongoBookingRepository } from './repositories/booking.repository';
import { MongoEventRepository } from './repositories/event.repository';
import { MongoUserRepository } from './repositories/user.repository';
import { createAuthRouter } from './routes/auth.routes';
import { createEventRouter } from './routes/event.routes';
import { healthRouter } from './routes/health.routes';
import { AuthService } from './services/auth.service';
import { EventService } from './services/event.service';
import { TokenService } from './services/token.service';

export function createApp() {
  const app = express();
  const tokens = new TokenService(loadJwtConfig());
  const authService = new AuthService(new MongoUserRepository(), tokens);
  const authController = new AuthController(authService);
  const eventService = new EventService(new MongoEventRepository(), new MongoBookingRepository());
  const eventController = new EventController(eventService);

  app.use(express.json());
  app.use('/api/health', healthRouter);
  app.use('/api/auth', createAuthRouter(authController));
  app.use('/api/events', createEventRouter(eventController, authenticate(tokens)));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
