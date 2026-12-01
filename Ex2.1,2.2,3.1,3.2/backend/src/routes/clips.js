import { Router } from 'express';
import Clip from '../models/Clip.js';

const router = Router();

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/v2/clips?player=nova  (read-only, public) – backend cho tool searchEvidenceClips
router.get('/api/v2/clips', async (req, res, next) => {
  try {
    const player = String(req.query.player ?? '').trim().slice(0, 40);
    const filter = player ? { player: { $regex: escapeRegex(player), $options: 'i' } } : {};
    const clips = await Clip.find(filter).sort({ createdAt: -1 }).limit(20).lean();
    res.json(clips);
  } catch (err) {
    next(err);
  }
});

export default router;
