import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import messagesRouter from './routes/messages.js';
import clipsRouter from './routes/clips.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      exposedHeaders: ['Retry-After', 'RateLimit-Limit', 'RateLimit-Remaining'],
    })
  );
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
  });

  app.use(messagesRouter);
  app.use(clipsRouter);

  app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
    if (err instanceof mongoose.Error.ValidationError) return res.status(422).json({ error: err.message });
    if (err instanceof mongoose.Error.CastError) return res.status(400).json({ error: `Invalid ${err.path}` });
    console.error('[error]', err);
    res.status(err.status || 500).json({ error: 'Internal server error' });
  });

  return app;
}
