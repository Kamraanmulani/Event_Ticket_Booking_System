import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  login = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.auth.login(req.body));
  };

  register = async (req: Request, res: Response): Promise<void> => {
    res.status(201).json(await this.auth.register(req.body));
  };
}
