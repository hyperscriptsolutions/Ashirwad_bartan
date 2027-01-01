import { NextRequest, NextResponse } from 'next/server';
import { getAuthAdmin } from '@/server/auth';

export async function GET(req: NextRequest) {
  const { admin, error } = await getAuthAdmin(req);
  if (error || !admin) return error!;
  return NextResponse.json({ user: admin });
}
