import express from 'express';
import { AuthController } from './controllers/auth.controller';
import { errorHandler } from './middleware/error-handler';
import { MongoUserRepository } from './repositories/user.repository';
import { createAuthRouter } from './routes/auth.routes';
import { healthRouter } from './routes/health.routes';
import { AuthService } from './services/auth.service';

export function createApp() {
  const app = express();
  const authController = new AuthController(new AuthService(new MongoUserRepository()));

  app.use(express.json());
  app.use('/api/health', healthRouter);
  app.use('/api/auth', createAuthRouter(authController));
  app.use(errorHandler);

  return app;
}
