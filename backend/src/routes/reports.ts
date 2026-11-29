import { Router } from 'express';
import { reportController } from '../controllers/reportController';
import { requireAuth } from '../middleware/requireAuth';

export const reportRouter = Router();

reportRouter.use(requireAuth);

reportRouter.get('/daily', reportController.daily);
reportRouter.get('/month-to-date', reportController.monthToDate);
reportRouter.get('/monthly', reportController.monthly);
