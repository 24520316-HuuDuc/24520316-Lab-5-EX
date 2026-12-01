/**
 * Production security: mọi key đọc từ process.env, KHÔNG hardcode trong source.
 * Thiếu biến nào thì báo rõ ngay khi khởi động.
 */
const REQUIRED = [
  'MONGODB_URI',
  'PUSHER_APP_ID',
  'PUSHER_KEY',
  'PUSHER_SECRET',
  'PUSHER_CLUSTER',
  'FIREBASE_PROJECT_ID',
];

export function assertEnv() {
  const missing = REQUIRED.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`[env] missing: ${missing.join(', ')}  -> điền vào backend/.env`);
    process.exit(1);
  }
}
