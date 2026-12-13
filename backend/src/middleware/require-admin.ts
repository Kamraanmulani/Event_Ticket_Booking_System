import { RequestHandler } from 'express';
import { ForbiddenError } from '../errors/app-error';

/** Must run after authenticate, which sets req.user. */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'ADMIN') throw new ForbiddenError('Admin access is required');
  next();
};
