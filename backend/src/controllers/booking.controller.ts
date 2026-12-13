import { Request, Response } from 'express';
import { BookingService } from '../services/booking.service';

export class BookingController {
  constructor(private readonly bookings: BookingService) {}

  book = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookings.book({
      // The user comes from the token, never from the body.
      userId: req.user!.id,
      eventId: String(req.params.id),
      tickets: req.body.tickets,
    });
    res.status(201).json(booking);
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.bookings.cancel(String(req.params.id), req.user!.id));
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.bookings.listForUser(req.user!.id));
  };
}
