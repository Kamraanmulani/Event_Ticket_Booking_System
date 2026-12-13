import express from 'express';
import { loadJwtConfig } from './config/env';
import { AuthController } from './controllers/auth.controller';
import { errorHandler } from './middleware/error-handler';
import { MongoUserRepository } from './repositories/user.repository';
import { createAuthRouter } from './routes/auth.routes';
import { healthRouter } from './routes/health.routes';
import { AuthService } from './services/auth.service';
import { TokenService } from './services/token.service';

export function createApp() {
  const app = express();
  const tokens = new TokenService(loadJwtConfig());
  const authService = new AuthService(new MongoUserRepository(), tokens);
  const authController = new AuthController(authService);

  app.use(express.json());
  app.use('/api/health', healthRouter);
  app.use('/api/auth', createAuthRouter(authController));
  app.use(errorHandler);

  return app;
}
