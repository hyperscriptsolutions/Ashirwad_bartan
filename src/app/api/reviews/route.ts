import { NextRequest, NextResponse } from 'next/server';
import { connectMongo } from '@/server/db';
import { Review } from '@/server/models/Review.js';
import { createNotification } from '@/server/audit.js';

export async function POST(req: NextRequest) {
  try {
    const { productId, productName, author, city, rating, title, comment } = await req.json();
    if (!productId || !author || !comment) {
      return NextResponse.json({ error: 'Product, author, and comment are required.' }, { status: 400 });
    }
    await connectMongo();
    const review = await Review.create({
      productId,
      productName: productName || '',
      author,
      city: city || 'Bahadurgarh',
      rating: Math.max(1, Math.min(5, Number(rating) || 5)),
      title: title || '',
      comment,
      verifiedPurchase: false,
      status: 'pending',
    });
    await createNotification({
      type: 'new_review',
      title: 'New Review Pending Approval',
      message: `${author} rated ${productName || 'a product'} ${review.rating}/5.`,
      refId: review._id.toString(),
    });
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Review failed' }, { status: 500 });
  }
}
