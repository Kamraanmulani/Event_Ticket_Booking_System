import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validateBody } from '../middleware/validate-body';
import { registerSchema } from '../validation/auth.schemas';

export function createAuthRouter(controller: AuthController) {
  const router = Router();

  router.post('/register', validateBody(registerSchema), controller.register);

  return router;
}
