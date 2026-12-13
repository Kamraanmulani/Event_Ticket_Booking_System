import { ErrorRequestHandler } from 'express';
import { AppError, ValidationError } from '../errors/app-error';

/** express.json() reports its failures as errors with a `type`; translate them into ours. */
function fromBodyParser(error: unknown): unknown {
  const type = (error as { type?: string } | null)?.type;
  if (type === 'entity.parse.failed') return new ValidationError('Request body is not valid JSON');
  if (type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }
  return error;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const known = fromBodyParser(error);

  if (known instanceof AppError) {
    res.status(known.status).json({ code: known.code, message: known.message });
    return;
  }

  // Unexpected errors are logged but not described to the client.
  console.error(error);
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Something went wrong' });
};
