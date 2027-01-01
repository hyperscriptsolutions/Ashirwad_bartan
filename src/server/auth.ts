import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';
import { AdminUser } from '@/server/models/AdminUser.js';
import { connectMongo } from './db';

export interface AuthAdmin {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  permissions: string[];
  isActive: boolean;
}

export function signAdminToken(user: { _id: { toString(): string }; role: string; email: string }) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is missing from environment.');
  return jwt.sign({ sub: user._id.toString(), role: user.role, email: user.email }, secret, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'],
  });
}

export async function getAuthAdmin(req: NextRequest): Promise<{ admin: AuthAdmin | null; error?: NextResponse }> {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return { admin: null, error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }) };
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return { admin: null, error: NextResponse.json({ error: 'JWT_SECRET not configured.' }, { status: 500 }) };
    }
    const payload = jwt.verify(token, secret) as { sub?: string };
    await connectMongo();
    const user = await AdminUser.findById(payload.sub).select('-passwordHash').lean();
    if (!user || !(user as AuthAdmin).isActive) {
      return { admin: null, error: NextResponse.json({ error: 'Session expired or deactivated.' }, { status: 401 }) };
    }
    return { admin: user as unknown as AuthAdmin };
  } catch {
    return { admin: null, error: NextResponse.json({ error: 'Invalid or expired token.' }, { status: 401 }) };
  }
}

export function hasPerm(admin: AuthAdmin, moduleKey: string): boolean {
  if (admin.role === 'super_admin') return true;
  return Array.isArray(admin.permissions) && admin.permissions.includes(moduleKey);
}

export function hasRole(admin: AuthAdmin, ...roles: string[]): boolean {
  return admin.role === 'super_admin' || roles.includes(admin.role);
}
