import { getAdminAuth } from '../config/firebaseAdmin.js';

/**
 * Server-side middleware: xác thực Firebase ID token gửi qua header
 *   Authorization: Bearer <idToken>
 * Danh tính (uid, tên) LẤY TỪ TOKEN, không tin dữ liệu client gửi trong body.
 */
export async function verifyFirebaseToken(req, res, next) {
  const header = req.get('authorization') || '';
  const match = header.match(/^Bearer (.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Missing Bearer token' });
  }
  try {
    const decoded = await getAdminAuth().verifyIdToken(match[1]);
    req.user = {
      uid: decoded.uid,
      name: decoded.name || decoded.email?.split('@')[0] || 'Anonymous',
      email: decoded.email,
      picture: decoded.picture,
    };
    next();
  } catch (err) {
    const expired = err.code === 'auth/id-token-expired';
    res.status(401).json({ error: expired ? 'Token expired' : 'Invalid token' });
  }
}
