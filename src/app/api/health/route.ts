import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectMongo } from '@/server/db';

export async function GET() {
  const mongoConfigured = Boolean(process.env.MONGODB_URI);
  let mongoConnected = mongoose.connection.readyState === 1;

  if (mongoConfigured && !mongoConnected) {
    try {
      await Promise.race([
        connectMongo(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1500)),
      ]);
      mongoConnected = mongoose.connection.readyState === 1;
    } catch {
      mongoConnected = false;
    }
  }

  return NextResponse.json({
    ok: true,
    service: 'aashirwad-bartan-nextjs',
    mongoConfigured,
    mongoConnected,
    timestamp: new Date().toISOString(),
  });
}
