/**
 * Migration: likes (String)  ->  endorsements (Number, >= 0, integer)
 * Dùng update pipeline chạy hoàn toàn phía MongoDB (1 lệnh, không kéo dữ liệu về Node).
 *   "128" -> 128 | "" / "abc" / null -> 0 | "-5" -> 0
 * Chạy lại nhiều lần an toàn (idempotent): chỉ chạm vào document còn field "likes".
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/db.js';

await connectDB(process.env.MONGODB_URI);
const col = mongoose.connection.collection('reels');

const before = await col.find({ likes: { $exists: true } }, { projection: { title: 1, likes: 1 } }).toArray();
console.log(`[migrate] ${before.length} document(s) still use legacy "likes"`);

const result = await col.updateMany({ likes: { $exists: true } }, [
  {
    $set: {
      endorsements: {
        $max: [
          0,
          {
            $add: [
              { $ifNull: ['$endorsements', 0] },
              { $convert: { input: { $trim: { input: { $toString: '$likes' } } }, to: 'int', onError: 0, onNull: 0 } },
            ],
          },
        ],
      },
    },
  },
  { $unset: 'likes' },
]);

console.log(`[migrate] matched=${result.matchedCount} modified=${result.modifiedCount}`);

const ids = before.map((d) => d._id);
const after = await col.find({ _id: { $in: ids } }, { projection: { title: 1, likes: 1, endorsements: 1 } }).toArray();
const byId = new Map(after.map((d) => [String(d._id), d]));
console.table(
  before.map((d) => ({
    title: d.title.slice(0, 36),
    'likes (old, String)': JSON.stringify(d.likes),
    'endorsements (new, Number)': byId.get(String(d._id))?.endorsements,
    'likes still exists?': byId.get(String(d._id))?.likes !== undefined,
  }))
);

await disconnectDB();
