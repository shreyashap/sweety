import { HttpError } from '../errors';
import { authService } from '../services/authService';
import {
  clearAuthCookie,
  setAuthCookie,
  signToken
} from '../utils/authToken';
import { asyncHandler } from '../utils/asyncHandler';
import { loginSchema, registerSchema } from '../validators/auth';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);
    const user = await authService.register(input);
    setAuthCookie(res, signToken(user.id));
    res.status(201).json({ user });
  }),

  login: asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const user = await authService.login(input);
    setAuthCookie(res, signToken(user.id));
    res.json({ user });
  }),

  logout: asyncHandler(async (_req, res) => {
    clearAuthCookie(res);
    res.json({ message: 'Logged out.' });
  }),

  me: asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new HttpError(401, 'Please log in to continue.');
    }
    res.json({ user: req.user });
  })
};
  