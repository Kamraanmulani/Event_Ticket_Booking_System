import { Request, Response } from 'express';
import { ValidationError } from '../errors/app-error';
import { AuthService } from '../services/auth.service';
import { registerSchema } from '../validation/auth.schemas';

export class AuthController {
  constructor(private readonly auth: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const parsed = registerSchema.safeParse(req.body ?? {});
    if (!parsed.success) throw new ValidationError(parsed.error.issues[0].message);

    res.status(201).json(await this.auth.register(parsed.data));
  };
}
