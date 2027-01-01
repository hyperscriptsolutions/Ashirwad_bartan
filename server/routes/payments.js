import express from 'express';
import crypto from 'node:crypto';
import { Order } from '../models/Order.js';
import { PaymentTransaction } from '../models/PaymentTransaction.js';
import { createNotification, deductOrderStock } from '../utils/audit.js';

const router = express.Router();

/**
 * POST /api/payments/verify
 * Verifies Razorpay signature on the SERVER (never trust frontend payment success alone).
 */
router.post('/verify', async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(503).json({
        error: 'Payment gateway secret is not configured in server/.env.',
      });
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      await PaymentTransaction.findOneAndUpdate(
        { orderId },
        { status: 'failed', verifiedOnServer: false }
      );
      await createNotification({
        type: 'payment_failed',
        title: `Payment Verification Failed (${orderId})`,
        message: 'HMAC signature mismatch detected during checkout verification.',
        refId: String(orderId || ''),
      });
      return res.status(400).json({ ok: false, error: 'Payment signature verification failed.' });
    }

    const order = await Order.findOneAndUpdate(
      { orderId },
      {
        $set: {
          paymentStatus: 'paid',
          paymentTransactionId: razorpay_payment_id,
          status: 'Confirmed',
        },
        $push: {
          statusHistory: {
            status: 'Confirmed',
            note: `Payment verified (${razorpay_payment_id})`,
            updatedBy: 'Payment Gateway',
            at: new Date(),
          },
        },
      },
      { new: true }
    );

    if (order) {
      await PaymentTransaction.findOneAndUpdate(
        { orderId },
        {
          $set: {
            transactionId: razorpay_payment_id,
            status: 'paid',
            gateway: 'razorpay',
            verifiedOnServer: true,
          },
        },
        { upsert: true }
      );
      // Idempotent — will skip safely if already deducted
      await deductOrderStock(order, 'Payment Webhook');
    }

    res.json({ ok: true, order });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/payments/webhook
 * Idempotent Razorpay webhook endpoint (verifies X-Razorpay-Signature).
 */
router.post('/webhook', async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) return res.status(503).json({ error: 'Webhook secret not configured.' });

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);
    const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

    if (signature !== expected) {
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBody);
    const paymentEntity = event?.payload?.payment?.entity;
    const orderId = paymentEntity?.notes?.orderId;

    if (event.event === 'payment.captured' && orderId) {
      const order = await Order.findOneAndUpdate(
        { orderId },
        {
          $set: {
            paymentStatus: 'paid',
            paymentTransactionId: paymentEntity.id,
          },
        },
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

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

export default router;
