import { RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../errors/app-error';

// Express 5 makes req.query read-only, so the parsed values go into res.locals.
export const validateQuery =
  (schema: z.ZodType): RequestHandler =>
  (req, res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) throw new ValidationError(parsed.error.issues[0].message);

    res.locals.query = parsed.data;
    next();
  };
