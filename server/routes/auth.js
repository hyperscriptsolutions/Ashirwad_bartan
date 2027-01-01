import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { AdminUser } from '../models/AdminUser.js';
import { requireAuth, signAdminToken } from '../middleware/auth.js';
import { logActivity } from '../utils/audit.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body || {};
    const rawId = String(identifier || email || '').trim().toLowerCase();
    const digits = rawId.replace(/\D/g, '').slice(-10);

    if (!rawId || !password) {
      return res.status(400).json({ error: 'Email/phone and password are required.' });
    }

    const user = await AdminUser.findOne({
      $or: [
        { email: rawId },
        ...(digits.length === 10 ? [{ phone: new RegExp(`${digits}$`) }] : []),
      ],
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account.' });
    }

    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    user.lastLoginAt = new Date();
    user.loginHistory.unshift({
      at: new Date(),
      ip: req.ip || '',
      userAgent: String(req.headers['user-agent'] || '').slice(0, 180),
    });
    user.loginHistory = user.loginHistory.slice(0, 30);
    await user.save();

    const token = signAdminToken(user);
    await logActivity({
      admin: user,
      action: 'LOGIN',
      module: 'auth',
      targetId: user._id.toString(),
      details: `Signed in from ${req.ip || 'unknown IP'}`,
    });

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        permissions: user.permissions,
        lastLoginAt: user.lastLoginAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.admin });
});

router.post('/logout', requireAuth, async (req, res) => {
  await logActivity({ admin: req.admin, action: 'LOGOUT', module: 'auth', targetId: req.admin._id });
  res.json({ ok: true });
});

export default router;
