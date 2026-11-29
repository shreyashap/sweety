import type { Request } from 'express';
import { HttpError } from '../errors';

export const getUserId = (req: Request): string => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in to continue.');
  }
  return req.user.id;
};
