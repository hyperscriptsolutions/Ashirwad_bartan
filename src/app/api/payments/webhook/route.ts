import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { connectMongo } from '@/server/db';
import { Order } from '@/server/models/Order.js';
import { PaymentTransaction } from '@/server/models/PaymentTransaction.js';
import { deductOrderStock } from '@/server/audit.js';

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) return NextResponse.json({ error: 'Webhook secret not configured.' }, { status: 503 });

    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');
    const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    if (signature !== expected) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
    }

    await connectMongo();
    const event = JSON.parse(rawBody);
    const paymentEntity = event?.payload?.payment?.entity;
    const orderId = paymentEntity?.notes?.orderId;

    if (event.event === 'payment.captured' && orderId) {
      const order = await Order.findOneAndUpdate(
        { orderId },
        { $set: { paymentStatus: 'paid', paymentTransactionId: paymentEntity.id } },
        { new: true }
      );
      if (order) {
        await PaymentTransaction.findOneAndUpdate(
          { orderId },
          {
            $set: {
              transactionId: paymentEntity.id,
              status: 'paid',
              gateway: 'razorpay_webhook',
              verifiedOnServer: true,
              rawPayload: paymentEntity,
            },
          },
          { upsert: true }
        );
        await deductOrderStock(order, 'Razorpay Webhook');
      }
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Webhook failed' }, { status: 500 });
  }
}
