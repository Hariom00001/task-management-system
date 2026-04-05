import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes';
import taskRoutes from './routes/task.routes';
import { globalErrorHandler } from './middleware/error.middleware';
import { config } from './config';

const app = express();

// Allow requests from the Next.js frontend
app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', environment: 'mysql' });
});

app.use(globalErrorHandler);

app.listen(config.port, () => {
  console.log(`Server is running at http://localhost:${config.port}`);
});
