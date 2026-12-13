import { RequestHandler } from 'express';
import { z } from 'zod';
import { ValidationError } from '../errors/app-error';

/** Replaces req.body with the parsed data, so controllers only ever see valid input. */
export const validateBody =
  (schema: z.ZodType): RequestHandler =>
  (req, _res, next) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) throw new ValidationError(parsed.error.issues[0].message);

    req.body = parsed.data;
    next();
  };
