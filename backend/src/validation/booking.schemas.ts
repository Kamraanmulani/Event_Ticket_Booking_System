import { z } from 'zod';
import { wholeNumber } from './fields';

export const bookSchema = z.object({
  tickets: wholeNumber('Tickets', 1, 'Tickets must be at least 1'),
});
