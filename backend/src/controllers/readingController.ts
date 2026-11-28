import type { Request } from 'express';
import { HttpError } from '../errors';
import { readingService } from '../services/readingService';
import { asyncHandler } from '../utils/asyncHandler';
import {
  createReadingSchema,
  dateQuerySchema,
  readingIdParamSchema,
  updateReadingSchema
} from '../validators/readings';

const currentUserId = (req: Request): string => {
  if (!req.user) {
    throw new HttpError(401, 'Please log in to continue.');
  }
  return req.user.id;
};

export const readingController = {
  list: asyncHandler(async (req, res) => {
    const { date } = dateQuerySchema.parse(req.query);
    const readings = await readingService.listByDate(currentUserId(req), date);
    res.json({ readings });
  }),

  create: asyncHandler(async (req, res) => {
    const input = createReadingSchema.parse(req.body);
    const reading = await readingService.create(currentUserId(req), input);
    res.status(201).json({ reading });
  }),

  update: asyncHandler(async (req, res) => {
    const { id } = readingIdParamSchema.parse(req.params);
    const input = updateReadingSchema.parse(req.body);
    const reading = await readingService.update(currentUserId(req), id, input);
    res.json({ reading });
  }),

  delete: asyncHandler(async (req, res) => {
    const { id } = readingIdParamSchema.parse(req.params);
    await readingService.delete(currentUserId(req), id);
    res.status(204).end();
  })
};
