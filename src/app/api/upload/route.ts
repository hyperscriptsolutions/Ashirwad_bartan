import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getAuthAdmin } from '@/server/auth';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const { error } = await getAuthAdmin(req);
  if (error) return error;

  try {
    const formData = await req.formData();
    const files = formData.getAll('images').filter((v): v is File => v instanceof File);
    if (files.length === 0) {
      return NextResponse.json({ error: 'No images uploaded.' }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const urls: string[] = [];
    for (const file of files.slice(0, 10)) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json({ error: 'Only JPG, PNG, WebP, or AVIF images are allowed.' }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: 'Each image must be under 5 MB.' }, { status: 400 });
      }
      const extRaw = path.extname(file.name).toLowerCase();
      const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(extRaw) ? extRaw : '.jpg';
      const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`;
      const buf = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(path.join(uploadDir, filename), buf);
      urls.push(`/uploads/${filename}`);
    }

    return NextResponse.json({ urls }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Upload failed' }, { status: 500 });
  }
}
