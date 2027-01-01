import jwt from 'jsonwebtoken';
import { AdminUser } from '../models/AdminUser.js';

export function signAdminToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is missing from server environment.');
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) return res.status(401).json({ error: 'Authentication required.' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await AdminUser.findById(payload.sub).select('-passwordHash');
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Session expired or account deactivated.' });
    }
    req.admin = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin) return res.status(401).json({ error: 'Authentication required.' });
    if (req.admin.role === 'super_admin' || roles.includes(req.admin.role)) return next();
    return res.status(403).json({ error: 'Insufficient role privileges.' });
  };
}

export function requirePermission(moduleKey) {
  return (req, res, next) => {
    if (!req.admin) return res.status(401).json({ error: 'Authentication required.' });
    if (req.admin.role === 'super_admin') return next();
    if (Array.isArray(req.admin.permissions) && req.admin.permissions.includes(moduleKey)) {
      return next();
    }
    return res.status(403).json({ error: `Missing permission for module: ${moduleKey}` });
  };
}
