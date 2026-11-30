import mongoose from 'mongoose';

/**
 * Mongoose 8: connect() trả về Promise, KHÔNG dùng callback,
 * và KHÔNG truyền các cờ đã lỗi thời (useNewUrlParser, useUnifiedTopology,
 * useCreateIndex, useFindAndModify) — Mongoose 6+ đã bỏ chúng.
 */
export async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI is missing (copy .env.example -> .env)');
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  const { host, port, name } = mongoose.connection;
  console.log(`[db] connected -> ${host}:${port}/${name}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  console.log('[db] disconnected');
}
