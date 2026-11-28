import { Router } from 'express';
import { readingController } from '../controllers/readingController';
import { requireAuth } from '../middleware/requireAuth';

export const readingRouter = Router();

readingRouter.use(requireAuth);

readingRouter.get('/', readingController.list);
readingRouter.post('/', readingController.create);
readingRouter.put('/:id', readingController.update);
readingRouter.delete('/:id', readingController.delete);
