import { reportService } from '../services/reportService';
import { asyncHandler } from '../utils/asyncHandler';
import { getUserId } from '../utils/requestUser';
import { dateQuerySchema } from '../validators/readings';

export const reportController = {
  daily: asyncHandler(async (req, res) => {
    const { date } = dateQuerySchema.parse(req.query);
    const report = await reportService.daily(getUserId(req), date);
    res.json({ report });
  }),

  monthToDate: asyncHandler(async (req, res) => {
    const { date } = dateQuerySchema.parse(req.query);
    const report = await reportService.monthToDate(getUserId(req), date);
    res.json({ report });
  }),

  monthly: asyncHandler(async (req, res) => {
    const { date } = dateQuerySchema.parse(req.query);
    const report = await reportService.monthly(getUserId(req), date);
    res.json({ report });
  })
};
