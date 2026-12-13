import { loadJwtConfig } from './config/env';
import { AuthController } from './controllers/auth.controller';
import { BookingController } from './controllers/booking.controller';
import { EventController } from './controllers/event.controller';
import { MongoBookingRepository } from './repositories/booking.repository';
import { MongoEventRepository } from './repositories/event.repository';
import { MongoUserRepository } from './repositories/user.repository';
import { AuthService } from './services/auth.service';
import { BookingService } from './services/booking.service';
import { EventService } from './services/event.service';
import { TokenService } from './services/token.service';

/** The one place where concrete repositories are chosen and injected. */
export function createContainer() {
  const tokens = new TokenService(loadJwtConfig());
  const events = new MongoEventRepository();
  const bookings = new MongoBookingRepository();

  return {
    tokens,
    authController: new AuthController(new AuthService(new MongoUserRepository(), tokens)),
    eventController: new EventController(new EventService(events, bookings)),
    bookingController: new BookingController(new BookingService(events, bookings)),
  };
}
