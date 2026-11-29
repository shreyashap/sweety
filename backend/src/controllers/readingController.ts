import { readingService } from '../services/readingService';
import { asyncHandler } from '../utils/asyncHandler';
import { getUserId } from '../utils/requestUser';
import {
  createReadingSchema,
  dateQuerySchema,
  historyQuerySchema,
  readingIdParamSchema,
  updateReadingSchema
} from '../validators/readings';

export const readingController = {
  list: asyncHandler(async (req, res) => {
    const { date } = dateQuerySchema.parse(req.query);
    const readings = await readingService.listByDate(getUserId(req), date);
    res.json({ readings });
  }),

  history: asyncHandler(async (req, res) => {
    const { page, limit } = historyQuerySchema.parse(req.query);
    const result = await readingService.listHistory(getUserId(req), page, limit);
    res.json(result);
  }),

  create: asyncHandler(async (req, res) => {
    const input = createReadingSchema.parse(req.body);
    const reading = await readingService.create(getUserId(req), input);
    res.status(201).json({ reading });
  }),

  update: asyncHandler(async (req, res) => {
    const { id } = readingIdParamSchema.parse(req.params);
    const input = updateReadingSchema.parse(req.body);
    const reading = await readingService.update(getUserId(req), id, input);
    res.json({ reading });
  }),

  delete: asyncHandler(async (req, res) => {
    const { id } = readingIdParamSchema.parse(req.params);
    await readingService.delete(getUserId(req), id);
    res.status(204).end();
  })
};
