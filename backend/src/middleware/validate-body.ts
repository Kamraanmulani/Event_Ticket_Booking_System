import { RequestHandler } from 'express';
import { z } from 'zod';
import { parseOrThrow } from '../validation/parse';

/** Replaces req.body with the parsed data, so controllers only ever see valid input. */
export const validateBody =
  (schema: z.ZodType): RequestHandler =>
  (req, _res, next) => {
    req.body = parseOrThrow(schema, req.body ?? {});
    next();
  };
