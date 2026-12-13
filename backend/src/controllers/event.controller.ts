import { Request, Response } from 'express';
import { EventService } from '../services/event.service';

export class EventController {
  constructor(private readonly events: EventService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.events.create(req.body));
  };
}
