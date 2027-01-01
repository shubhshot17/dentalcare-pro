import express from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { requestLogger } from './middleware/request-logger.js';
import { notFound } from './middleware/not-found.js';
import healthRoutes from './routes/health.routes.js';
import appointmentsRoutes from './routes/appointments.routes.js';
import contactRoutes from './routes/contact.routes.js';

const app = express();

app.use(cors());
if (config.nodeEnv === 'development') {
  app.use(requestLogger);
}
app.use(express.json());
app.use('/api/health', healthRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/contact', contactRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
