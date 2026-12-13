import { RequestHandler, Router } from 'express';
import { EventController } from '../controllers/event.controller';
import { requireAdmin } from '../middleware/require-admin';
import { validateBody } from '../middleware/validate-body';
import { createEventSchema, updateEventSchema } from '../validation/event.schemas';

export function createEventRouter(controller: EventController, authenticated: RequestHandler) {
  const router = Router();
  // Every event endpoint needs a valid token.
  router.use(authenticated);

  router.get('/', controller.list);
  router.post('/', requireAdmin, validateBody(createEventSchema), controller.create);

  router.put('/:id', requireAdmin, validateBody(updateEventSchema), controller.update);

  router.delete('/:id', requireAdmin, controller.delete);

  return router;
}
