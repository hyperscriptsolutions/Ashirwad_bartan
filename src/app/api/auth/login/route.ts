import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectMongo } from '@/server/db';
import { signAdminToken } from '@/server/auth';
import { AdminUser } from '@/server/models/AdminUser.js';
import { logActivity } from '@/server/audit.js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawId = String(body?.identifier || body?.email || '').trim().toLowerCase();
    const digits = rawId.replace(/\D/g, '').slice(-10);
    const password = String(body?.password || '');

    if (!rawId || !password) {
      return NextResponse.json({ error: 'Email/phone and password are required.' }, { status: 400 });
    }

    await connectMongo();
    const user = await AdminUser.findOne({
      $or: [
        { email: rawId },
        ...(digits.length === 10 ? [{ phone: new RegExp(`${digits}$`) }] : []),
      ],
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: 'Invalid credentials or inactive account.' }, { status: 401 });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    user.lastLoginAt = new Date();
    user.loginHistory.unshift({
      at: new Date(),
      ip: req.headers.get('x-forwarded-for') || '',
      userAgent: (req.headers.get('user-agent') || '').slice(0, 180),
    });
    user.loginHistory = user.loginHistory.slice(0, 30);
    await user.save();

    const token = signAdminToken(user);
    await logActivity({ admin: user, action: 'LOGIN', module: 'auth', targetId: user._id.toString(), details: 'Next.js JWT Login' });

    return NextResponse.json({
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
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Login failed' }, { status: 500 });
  }
}
