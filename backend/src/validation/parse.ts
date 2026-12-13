import { z } from 'zod';
import { ValidationError } from '../errors/app-error';

/** Returns the parsed input, or reports the first problem as a 400. */
export function parseOrThrow(schema: z.ZodType, input: unknown) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) throw new ValidationError(parsed.error.issues[0].message);

  return parsed.data;
}
