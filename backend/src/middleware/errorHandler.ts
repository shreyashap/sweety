import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { HttpError } from '../errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({ error: error.message });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: error.issues[0]?.message ?? 'Please check the submitted data.'
    });
    return;
  }

  console.error(error);
  res.status(500).json({
    error: env.NODE_ENV === 'production' ? 'Something went wrong.' : String(error)
  });
};
