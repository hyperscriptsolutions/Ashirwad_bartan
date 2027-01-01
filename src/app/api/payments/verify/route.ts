import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { connectMongo } from '@/server/db';
import { Order } from '@/server/models/Order.js';
import { PaymentTransaction } from '@/server/models/PaymentTransaction.js';
import { createNotification, deductOrderStock } from '@/server/audit.js';

export async function POST(req: NextRequest) {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json({ error: 'Payment gateway secret is not configured.' }, { status: 503 });
    }
    await connectMongo();
    const expected = crypto.createHmac('sha256', secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');

    if (expected !== razorpay_signature) {
      await PaymentTransaction.findOneAndUpdate({ orderId }, { status: 'failed', verifiedOnServer: false });
      await createNotification({
        type: 'payment_failed',
        title: `Payment Verification Failed (${orderId})`,
        message: 'HMAC signature mismatch detected during verification.',
        refId: String(orderId || ''),
      });
      return NextResponse.json({ ok: false, error: 'Payment signature verification failed.' }, { status: 400 });
    }

    const order = await Order.findOneAndUpdate(
      { orderId },
      {
        $set: { paymentStatus: 'paid', paymentTransactionId: razorpay_payment_id, status: 'Confirmed' },
        $push: { statusHistory: { status: 'Confirmed', note: `Verified (${razorpay_payment_id})`, updatedBy: 'Payment Gateway', at: new Date() } },
      },
      { new: true }
    );
    if (order) {
      await PaymentTransaction.findOneAndUpdate(
        { orderId },
        { $set: { transactionId: razorpay_payment_id, status: 'paid', gateway: 'razorpay', verifiedOnServer: true } },
        { upsert: true }
      );
      await deductOrderStock(order, 'Payment Verification');
    }
    return NextResponse.json({ ok: true, order });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Verification failed' }, { status: 500 });
  }
}
