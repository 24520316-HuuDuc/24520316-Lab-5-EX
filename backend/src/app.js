import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import reelsRouter from './routes/reels.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
      methods: ['GET', 'PATCH'],
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    });
  });

  app.use(reelsRouter);

  // 404 cho route không tồn tại
  app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
  });

  // Error handler tập trung (Express 5 tự chuyển lỗi async vào đây)
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ error: `Invalid value for ${err.path}` });
    }
    if (err instanceof mongoose.Error.ValidationError) {
      return res.status(422).json({ error: err.message });
    }
    console.error('[error]', err);
    res.status(err.status || 500).json({ error: 'Internal server error' });
  });

  return app;
}
