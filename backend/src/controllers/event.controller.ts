import { Request, Response } from 'express';
import { EventService } from '../services/event.service';

export class EventController {
  constructor(private readonly events: EventService) {}

  update = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.events.update(String(req.params.id), req.body));
  };

  addSeats = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.events.addSeats(String(req.params.id), req.body.seats));
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    await this.events.delete(String(req.params.id));
    res.status(204).end();
  };

  list = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.events.listUpcoming());
  };

  search = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.events.search(res.locals.query));
  };

  create = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.events.create(req.body));
  };
}
