import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';

export function createAuthRouter(controller: AuthController) {
  const router = Router();

  router.post('/register', controller.register);

  return router;
}
