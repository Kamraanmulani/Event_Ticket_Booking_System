import { ErrorRequestHandler } from 'express';
import { AppError, ValidationError } from '../errors/app-error';

const isMalformedJson = (error: unknown) =>
  error instanceof SyntaxError && 'type' in error && error.type === 'entity.parse.failed';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const known = isMalformedJson(error)
    ? new ValidationError('Request body is not valid JSON')
    : error;

  if (known instanceof AppError) {
    res.status(known.status).json({ code: known.code, message: known.message });
    return;
  }

  // Unexpected errors are logged but not described to the client.
  console.error(error);
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Something went wrong' });
};
