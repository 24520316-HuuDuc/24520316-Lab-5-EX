/**
 * Sprint 3 – Protocol verification helper.
 * Ghi N tin nhắn THẲNG vào MongoDB (không qua API) -> Change Stream của server
 * bắt insert -> Pusher -> UI. Mở DevTools > Network > WS để thấy 10 frame
 * đi qua CÙNG 1 WebSocket.
 *
 *   npm run burst                  # 10 tin vào phòng "general"
 *   npm run burst -- pgs-handcam 10
 */
import 'dotenv/config';
import Message from '../src/models/Message.js';
import { connectDB, disconnectDB } from '../src/db.js';

const [roomId = 'general', nArg = '10'] = process.argv.slice(2);
const N = Math.min(100, Number(nArg) || 10);

await connectDB(process.env.MONGODB_URI);
for (let i = 1; i <= N; i++) {
  const doc = await Message.create({
    roomId,
    senderUid: 'system-burst',
    senderName: 'Burst Bot',
    role: 'system',
    text: `Protocol check ${i}/${N} – change stream → Pusher → 1 WebSocket`,
  });
  console.log(`[burst] inserted ${i}/${N} ${doc._id}`);
  await new Promise((r) => setTimeout(r, 400));
}
await disconnectDB();
