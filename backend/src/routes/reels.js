import { Router } from 'express';
import Reel from '../models/Reel.js';

const router = Router();

const OBJECT_ID_RE = /^[a-f\d]{24}$/i;

/** Trả 400 sớm cho id không hợp lệ thay vì để CastError ném lên 500. */
function validateId(req, res, next) {
  if (!OBJECT_ID_RE.test(req.params.id)) {
    return res.status(400).json({ error: 'Invalid reel id' });
  }
  next();
}

// GET /api/v2/reels  -> danh sách reel cho feed
router.get('/api/v2/reels', async (req, res, next) => {
  try {
    const reels = await Reel.find().sort({ _id: 1 }).lean();
    res.json(reels);
  } catch (err) {
    next(err);
  }
});

// GET /api/v2/reels/:id  -> 1 reel (dùng cho stress test đọc before/after)
router.get('/api/v2/reels/:id', validateId, async (req, res, next) => {
  try {
    const reel = await Reel.findById(req.params.id).lean();
    if (!reel) return res.status(404).json({ error: 'Reel not found' });
    res.json(reel);
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/v2/reels/:id/endorse
 * Concurrency guard: $inc là toán tử nguyên tử ở tầng MongoDB (document-level
 * atomicity) -> N request đồng thời luôn cộng đúng N, không mất lượt nào.
 * KHÔNG làm kiểu read-modify-write: findById -> +1 -> save().
 */
router.patch('/api/v2/reels/:id/endorse', validateId,
  async (req, res, next) => {
    try {
      const updated = await Reel.findByIdAndUpdate(
        req.params.id,
        { $inc: { endorsements: 1 } },
        { new: true, runValidators: true }
      );
      if (!updated) {
        return res.status(404).json({ error: 'Reel not found' });
      }
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * ⚠️ CHỈ ĐỂ DEMO race condition (bật bằng ENABLE_NAIVE_DEMO=true).
 * Read-modify-write: 2 request cùng đọc 10 -> cùng ghi 11 => mất 1 lượt.
 */
if (process.env.ENABLE_NAIVE_DEMO === 'true') {
  router.patch('/api/v2/reels/:id/endorse-naive', validateId, async (req, res, next) => {
    try {
      const reel = await Reel.findById(req.params.id);
      if (!reel) return res.status(404).json({ error: 'Reel not found' });
      await new Promise((r) => setTimeout(r, 5)); // mô phỏng độ trễ xử lý
      reel.endorsements = reel.endorsements + 1;
      await reel.save();
      res.json(reel);
    } catch (err) {
      next(err);
    }
  });
  console.warn('[demo] /endorse-naive is ENABLED (race-condition demo only)');
}

export default router;
