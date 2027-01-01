import { NextRequest, NextResponse } from 'next/server';
import { connectMongo } from '@/server/db';
import { Coupon } from '@/server/models/Coupon.js';

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal = 0, itemProductIds = [], itemCategories = [] } = await req.json();
    await connectMongo();
    const normalized = String(code || '').trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalized, isActive: true });
    if (!coupon) return NextResponse.json({ ok: false, message: 'Coupon not found or inactive.' }, { status: 404 });

    const now = new Date();
    if (coupon.startDate && now < coupon.startDate) {
      return NextResponse.json({ ok: false, message: 'This coupon is not active yet.' }, { status: 400 });
    }
    if (coupon.expiryDate && now > coupon.expiryDate) {
      return NextResponse.json({ ok: false, message: 'This coupon has expired.' }, { status: 400 });
    }
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json({ ok: false, message: 'Coupon usage limit reached.' }, { status: 400 });
    }
    if (subtotal < coupon.minOrderAmount) {
      return NextResponse.json({ ok: false, message: `Minimum order of ₹${coupon.minOrderAmount} required.` }, { status: 400 });
    }
    if (coupon.productIds.length > 0 && !itemProductIds.some((id: string) => coupon.productIds.includes(id))) {
      return NextResponse.json({ ok: false, message: 'Coupon does not apply to items in your cart.' }, { status: 400 });
    }
    if (coupon.categorySlugs.length > 0 && !itemCategories.some((c: string) => coupon.categorySlugs.includes(c))) {
      return NextResponse.json({ ok: false, message: 'Coupon does not apply to these categories.' }, { status: 400 });
    }

    let discount = 0;
    if (coupon.type === 'percent') {
      discount = Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount || Infinity);
    } else if (coupon.type === 'fixed') {
      discount = Math.min(coupon.value, subtotal);
    }

    return NextResponse.json({
      ok: true,
      code: coupon.code,
      type: coupon.type,
      discount,
      freeShipping: coupon.type === 'free_shipping',
      label: coupon.label || `${coupon.code} applied`,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Coupon check failed' }, { status: 500 });
  }
}
