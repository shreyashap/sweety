import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { authRouter } from './routes/auth';
import { healthRouter } from './routes/health';
import { readingRouter } from './routes/readings';
import { reportRouter } from './routes/reports';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use('/api/auth', authRouter);
app.use('/api/health', healthRouter);
app.use('/api/readings', readingRouter);
app.use('/api/reports', reportRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
