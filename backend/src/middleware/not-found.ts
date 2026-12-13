import { RequestHandler } from 'express';
import { NotFoundError } from '../errors/app-error';

export const notFound: RequestHandler = (req) => {
  throw new NotFoundError(`No route for ${req.method} ${req.path}`);
};
