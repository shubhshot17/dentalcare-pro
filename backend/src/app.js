import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { requestLogger } from './middleware/request-logger.js';
import { notFound } from './middleware/not-found.js';
import healthRoutes from './routes/health.routes.js';

const app = express();

app.use(cors());
if (config.nodeEnv === 'development') {
  app.use(requestLogger);
}
app.use(express.json());
app.use('/api/health', healthRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
