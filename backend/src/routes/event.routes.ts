import { RequestHandler, Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { EventController } from '../controllers/event.controller';
import { requireAdmin } from '../middleware/require-admin';
import { validateBody } from '../middleware/validate-body';
import { validateQuery } from '../middleware/validate-query';
import { bookSchema } from '../validation/booking.schemas';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validation/event.schemas';

export function createEventRouter(
  controller: EventController,
  bookings: BookingController,
  authenticated: RequestHandler,
) {
  const router = Router();
  // Every event endpoint needs a valid token.
  router.use(authenticated);

  router.get('/', controller.list);
  // Keep /search above the /:id routes, or "search" would be read as an event id.
  router.get('/search', validateQuery(searchEventsSchema), controller.search);
  router.post('/', requireAdmin, validateBody(createEventSchema), controller.create);

  router.put('/:id', requireAdmin, validateBody(updateEventSchema), controller.update);

  router.delete('/:id', requireAdmin, controller.delete);

  router.post('/:id/add-seats', requireAdmin, validateBody(addSeatsSchema), controller.addSeats);

  router.post('/:id/book', validateBody(bookSchema), bookings.book);

  return router;
}
