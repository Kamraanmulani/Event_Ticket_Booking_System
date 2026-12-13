import { RequestHandler } from 'express';
import { z } from 'zod';
import { parseOrThrow } from '../validation/parse';

// Express 5 makes req.query read-only, so the parsed values go into res.locals.
export const validateQuery =
  (schema: z.ZodType): RequestHandler =>
  (req, res, next) => {
    res.locals.query = parseOrThrow(schema, req.query);
    next();
  };
