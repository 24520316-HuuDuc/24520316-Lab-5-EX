import 'dotenv/config';
import { createRequire } from 'node:module';
import mongoose from 'mongoose';
import { assertEnv } from './config/env.js';
import { connectDB, disconnectDB } from './db.js';
import { getPusher } from './config/pusher.js';
import { startMessageStream } from './changeStream.js';
import { createApp } from './app.js';

assertEnv();

const require = createRequire(import.meta.url);
const expressVersion = require('express/package.json').version;
const PORT = Number(process.env.PORT) || 5001;

try {
  await connectDB(process.env.MONGODB_URI);
} catch (err) {
  console.error('[db] connection failed:', err.message);
  process.exit(1);
}

const stopStream = startMessageStream(getPusher());

const app = createApp();
const server = app.listen(PORT, (err) => {
  if (err) {
    console.error('[http] failed to start:', err);
    process.exit(1);
  }
  console.log(`[http] express@${expressVersion} · mongoose@${mongoose.version}`);
  console.log(`[http] listening on http://localhost:${PORT}`);
});

async function shutdown(signal) {
  console.log(`\n[${signal}] shutting down...`);
  server.close();
  await stopStream();
  await disconnectDB();
  process.exit(0);
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
