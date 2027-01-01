import { NextRequest, NextResponse } from 'next/server';
import { getAuthAdmin } from '@/server/auth';
import { logActivity } from '@/server/audit.js';

export async function POST(req: NextRequest) {
  const { admin } = await getAuthAdmin(req);
  if (admin) {
    await logActivity({ admin, action: 'LOGOUT', module: 'auth', targetId: String(admin._id) });
  }
  return NextResponse.json({ ok: true });
}
