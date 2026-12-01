/**
 * Rate limit đơn giản theo uid (fixed window, in-memory). Không cần thêm package.
 * Khớp chính sách công bố trong frontend/public/llms.txt.
 */
export function rateLimitByUser({ max = 20, windowMs = 60_000 } = {}) {
  const hits = new Map(); // uid -> { count, resetAt }

  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  }, windowMs).unref();

  return (req, res, next) => {
    const key = req.user?.uid ?? req.ip;
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    res.set('RateLimit-Limit', String(max));
    res.set('RateLimit-Remaining', String(Math.max(0, max - entry.count)));
    if (entry.count > max) {
      const retry = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(retry));
      return res.status(429).json({ error: `Rate limit exceeded. Retry in ${retry}s` });
    }
    next();
  };
}
