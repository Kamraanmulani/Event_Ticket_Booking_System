import { ErrorRequestHandler } from 'express';
import { AppError, ValidationError } from '../errors/app-error';

/** Express and its body parser report bad requests with `type` or `status`; translate them. */
function fromExpress(error: unknown): unknown {
  const { type, status } = (error ?? {}) as { type?: string; status?: number };
  if (type === 'entity.parse.failed') return new ValidationError('Request body is not valid JSON');
  if (type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }
  // Any other 4xx is the client's fault too. The original message is not passed on.
  if (!(error instanceof AppError) && status !== undefined && status >= 400 && status < 500) {
    return new AppError(status, 'BAD_REQUEST', 'The request could not be processed');
  }
  return error;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const known = fromExpress(error);

  if (known instanceof AppError) {
    res.status(known.status).json({ code: known.code, message: known.message });
    return;
  }

  // Unexpected errors are logged but not described to the client.
  console.error(error);
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Something went wrong' });
};
