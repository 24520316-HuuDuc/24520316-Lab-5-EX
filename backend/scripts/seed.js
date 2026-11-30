/**
 * npm run seed          -> xoá & tạo dữ liệu mẫu đúng schema mới (endorsements: Number)
 * npm run seed:legacy   -> tạo dữ liệu kiểu Lab 4 cũ (likes: String) để demo migration
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import Reel from '../src/models/Reel.js';
import { connectDB, disconnectDB } from '../src/db.js';

const GTV = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample';

// Video mẫu public để chạy ngay. Thay bằng clip handcam của nhóm:
// đặt file vào frontend/public/videos/xxx.mp4 và dùng videoUrl: '/videos/xxx.mp4'
const SAMPLE = [
  {
    title: 'Handcam POV · IGL clutch 1v3 – Erangel final circle',
    creator: 'team_alpha_igl',
    caption: 'Full handcam + monitor sync. Không macro, không script.',
  videoUrl: '/videos/reel1.mp4',
    legacyLikes: '128',
  },
  {
    title: 'Handcam POV · Recoil control M416 full-auto 6x',
    creator: 'fragger_nova',
    caption: 'Telemetry overlay: input khớp từng frame với spray pattern.',
videoUrl: '/videos/reel2.mp4',
    legacyLikes: '42',
  },
  {
    title: 'Handcam POV · Rotate qua cầu Miramar',
    creator: 'support_kaze',
    caption: 'Góc tay + màn hình 60fps cho cộng đồng kiểm chứng.',
   videoUrl: '/videos/reel3.mp4',
    legacyLikes: '',
  },
  {
    title: 'Handcam POV · Flick snipe Kar98k 300m',
    creator: 'sniper_vy',
    caption: 'Petition: bắt buộc handcam cho mọi trận PGS.',
videoUrl: '/videos/reel4.mp4',
    legacyLikes: '7',
  },
  {
    title: 'Handcam POV · Smoke wall & revive dưới bo',
    creator: 'team_alpha_igl',
    caption: 'Minh bạch từng thao tác – #HandcamForPGS',
  videoUrl: '/videos/reel5.mp4',
    legacyLikes: 'abc',
  },
];

const legacy = process.argv.includes('--legacy');

await connectDB(process.env.MONGODB_URI);
await Reel.deleteMany({});

if (legacy) {
  // Ghi thẳng vào collection để bỏ qua schema mới -> mô phỏng dữ liệu Lab 4
  const docs = SAMPLE.map(({ legacyLikes, ...r }) => ({
    ...r,
    likes: legacyLikes,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
  await mongoose.connection.collection('reels').insertMany(docs);
  console.log(`[seed:legacy] inserted ${docs.length} reels with legacy "likes: String"`);
  console.table(docs.map((d) => ({ title: d.title.slice(0, 40), likes: JSON.stringify(d.likes) })));
} else {
  const docs = await Reel.insertMany(SAMPLE.map(({ legacyLikes, ...r }) => r));
  console.log(`[seed] inserted ${docs.length} reels (endorsements: Number, default 0)`);
  console.table(docs.map((d) => ({ _id: String(d._id), title: d.title.slice(0, 40), endorsements: d.endorsements })));
}

await disconnectDB();
