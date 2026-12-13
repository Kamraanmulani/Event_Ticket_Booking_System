import { RequestHandler, Router } from 'express';
import { BookingController } from '../controllers/booking.controller';

export function createBookingRouter(controller: BookingController, authenticated: RequestHandler) {
  const router = Router();
  router.use(authenticated);

  router.get('/me', controller.listMine);

  return router;
}
