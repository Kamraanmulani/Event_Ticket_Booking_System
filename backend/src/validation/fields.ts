import { z } from 'zod';

/** A JSON number that is a whole number of at least `min`. */
export const wholeNumber = (label: string, min: number, tooLow: string) =>
  z
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(min, tooLow);
