import type { RequestHandler } from 'express';
import { HttpError } from '../errors';
import { authService } from '../services/authService';
import { AUTH_COOKIE, verifyToken } from '../utils/authToken';
import { asyncHandler } from '../utils/asyncHandler';

export const requireAuth: RequestHandler = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE];

  if (typeof token !== 'string') {
    throw new HttpError(401, 'Please log in to continue.');
  }

  const userId = verifyToken(token);

  if (!userId) {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }

  req.user = await authService.getCurrentUser(userId);
  next();
});
