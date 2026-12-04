import { db } from '../db/index.js';
import { ADMIN_COOKIE_NAME, verifyAuthToken } from '../utils/auth.js';

export function requireAdmin(req, res, next) {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  const payload = verifyAuthToken(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({ error: 'Authentication required. Please sign in as admin.' });
  }

  const admin = db
    .prepare('SELECT id, email, name, role FROM admin_users WHERE id = ?')
    .get(payload.sub);

  if (!admin) {
    return res.status(401).json({ error: 'Admin account not found or session revoked.' });
  }

  req.admin = admin;
  next();
}
