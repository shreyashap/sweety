import { Router } from 'express';
import { cache } from '../cache/cache';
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

healthRouter.get(
  '/redis',
  asyncHandler(async (_req, res) => {
    const redis = await cache.ping();
    res.json({ status: 'ok', redis });
  })
);
