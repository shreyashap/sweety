import { Router } from 'express';
import { db } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';

export const healthRouter = Router();

healthRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json({ status: 'ok' });
  })
);

healthRouter.get(
  '/db',
  asyncHandler(async (_req, res) => {
    await db.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  })
);
