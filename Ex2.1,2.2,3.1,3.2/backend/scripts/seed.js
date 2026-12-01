/** npm run seed -> tạo evidence clips cho tool searchEvidenceClips */
import 'dotenv/config';
import Clip from '../src/models/Clip.js';
import { connectDB, disconnectDB } from '../src/db.js';

const CLIPS = [
  { player: 'fragger_nova', title: 'M416 spray 6x – handcam sync', match: 'PGS W3 · Erangel', url: '/clips/nova-1.mp4', telemetry: { avgFps: 238, apm: 312, inputLagMs: 9 }, verified: true },
  { player: 'fragger_nova', title: 'Beryl reset 1v2 – monitor + hands', match: 'PGS W3 · Miramar', url: '/clips/nova-2.mp4', telemetry: { avgFps: 241, apm: 298, inputLagMs: 10 }, verified: true },
  { player: 'sniper_vy', title: 'Kar98k flick 300m', match: 'PGS W2 · Erangel', url: '/clips/vy-1.mp4', telemetry: { avgFps: 239, apm: 201, inputLagMs: 8 }, verified: true },
  { player: 'sniper_vy', title: 'Mini14 tap under smoke', match: 'PGS W2 · Taego', url: '/clips/vy-2.mp4', telemetry: { avgFps: 236, apm: 215, inputLagMs: 9 }, verified: false },
  { player: 'team_alpha_igl', title: 'IGL clutch 1v3 final circle', match: 'PGS W3 · Erangel', url: '/clips/alpha-1.mp4', telemetry: { avgFps: 240, apm: 276, inputLagMs: 9 }, verified: true },
  { player: 'support_kaze', title: 'Smoke wall + revive', match: 'PGS W1 · Vikendi', url: '/clips/kaze-1.mp4', telemetry: { avgFps: 237, apm: 188, inputLagMs: 11 }, verified: false },
];

await connectDB(process.env.MONGODB_URI);
await Clip.deleteMany({});
const docs = await Clip.insertMany(CLIPS);
console.log(`[seed] inserted ${docs.length} evidence clips`);
console.table(docs.map((d) => ({ player: d.player, title: d.title, avgFps: d.telemetry.avgFps, verified: d.verified })));
await disconnectDB();
