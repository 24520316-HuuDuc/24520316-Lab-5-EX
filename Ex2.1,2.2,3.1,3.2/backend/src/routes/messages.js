import { Router } from 'express';
import Message, { ROOM_ID_RE } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { rateLimitByUser } from '../middleware/rateLimit.js';

const router = Router();

function validateRoom(req, res, next) {
  if (!ROOM_ID_RE.test(req.params.roomId)) {
    return res.status(400).json({ error: 'Invalid roomId (a-z, 0-9, "-", max 40)' });
  }
  next();
}

// GET 50 tin gần nhất của phòng (cần đăng nhập)
router.get('/api/v2/rooms/:roomId/messages', validateRoom, verifyFirebaseToken, async (req, res, next) => {
  try {
    const docs = await Message.find({ roomId: req.params.roomId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json(docs.reverse());
  } catch (err) {
    next(err);
  }
});

/**
 * POST tin nhắn. Route này CHỈ ghi DB và trả 201.
 * Việc phát realtime do Change Stream đảm nhiệm (server/changeStream.js) ->
 * mọi nguồn insert (API, script, admin) đều được broadcast giống nhau.
 */
router.post(
  '/api/v2/rooms/:roomId/messages',
  validateRoom,
  verifyFirebaseToken,
  rateLimitByUser({
    max: Number(process.env.RATE_LIMIT_MAX) || 20,
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  }),
  async (req, res, next) => {
    try {
      const { text, role } = req.body ?? {};
      if (typeof text !== 'string' || !text.trim()) {
        return res.status(422).json({ error: 'text is required' });
      }
      const doc = await Message.create({
        roomId: req.params.roomId,
        senderUid: req.user.uid,       // từ token, không từ body
        senderName: req.user.name,     // từ token, không từ body
        role: role === 'agent' ? 'agent' : 'user', // client không được tự nhận 'system'
        text,
      });
      res.status(201).json(doc);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
