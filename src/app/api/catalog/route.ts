import { NextResponse } from 'next/server';
import { connectMongo } from '@/server/db';
import { Product } from '@/server/models/Product.js';
import { Category } from '@/server/models/Category.js';
import { Brand } from '@/server/models/Brand.js';
import { Review } from '@/server/models/Review.js';
import { StoreContent } from '@/server/models/StoreContent.js';

export async function GET() {
  try {
    await connectMongo();
    const [products, categories, brands, reviews, content] = await Promise.all([
      Product.find({ isActive: true }).sort({ createdAt: -1 }).lean(),
      Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      Brand.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      Review.find({ status: 'approved' }).sort({ createdAt: -1 }).lean(),
      StoreContent.findOne({ key: 'main' }).lean(),
    ]);
    return NextResponse.json({ products, categories, brands, reviews, content });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Database unavailable' },
      { status: 503 }
    );
  }
}
