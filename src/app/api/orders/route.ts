import { NextRequest, NextResponse } from 'next/server';
import { connectMongo } from '@/server/db';
import { Order } from '@/server/models/Order.js';
import { Customer } from '@/server/models/Customer.js';
import { Coupon } from '@/server/models/Coupon.js';
import { PaymentTransaction } from '@/server/models/PaymentTransaction.js';
import { createNotification, deductOrderStock } from '@/server/audit.js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.customerName || !body?.phone || !Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json({ error: 'Customer name, phone, and at least one item are required.' }, { status: 400 });
    }

    await connectMongo();
    const cleanPhone = String(body.phone).replace(/\D/g, '').slice(-10) || String(body.phone).trim();
    const existingCustomer = await Customer.findOne({ phone: cleanPhone });
    if (existingCustomer?.isBlocked) {
      return NextResponse.json({ error: 'This customer account is blocked. Please contact the store.' }, { status: 403 });
    }

    const orderId = body.orderId || `AB-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const customer = await Customer.findOneAndUpdate(
      { phone: cleanPhone },
      {
        $set: {
          name: body.customerName,
          email: body.email || existingCustomer?.email || '',
          address: body.address || existingCustomer?.address || '',
          city: body.city || 'Bahadurgarh',
          pincode: body.pincode || '124507',
          lastOrderAt: new Date(),
        },
        $inc: { totalOrders: 1, totalSpent: Number(body.total) || 0 },
      },
      { upsert: true, new: true }
    );

    if (!existingCustomer) {
      await createNotification({
        type: 'new_customer',
        title: 'New Customer Registered',
        message: `${body.customerName} (${cleanPhone}) placed their first order.`,
        refId: customer._id.toString(),
      });
    }

    const isPaid = body.paymentStatus === 'paid';
    const order = await Order.create({
      orderId,
      orderType: body.orderType || 'online',
      customerId: customer._id,
      customerName: body.customerName,
      phone: cleanPhone,
      email: body.email || '',
      address: body.address || '',
      city: body.city || 'Bahadurgarh',
      pincode: body.pincode || '124507',
      deliveryMethod: body.deliveryMethod || 'delivery',
      items: body.items.map((it: Record<string, unknown>) => ({
        productId: String(it.productId || it.name),
        name: String(it.name || ''),
        sku: String(it.sku || ''),
        variantId: String(it.variantId || ''),
        variantLabel: String(it.variantLabel || 'Standard'),
        quantity: Number(it.quantity) || 1,
        price: Number(it.price) || 0,
        gstPercent: Number(it.gstPercent) || 12,
        image: String(it.imageBase || it.image || ''),
      })),
      subtotal: Number(body.subtotal) || 0,
      discount: Number(body.discount) || 0,
      promoCode: body.promoCode || '',
      gstAmount: Number(body.gstAmount) || 0,
      shippingFee: Number(body.deliveryFee ?? body.shippingFee) || 0,
      total: Number(body.total) || 0,
      paymentMethod: body.paymentMethod || 'upi',
      paymentStatus: isPaid ? 'paid' : 'pending',
      paymentDetail: body.paymentDetail || '',
      status: body.status || 'Pending',
      statusHistory: [{ status: body.status || 'Pending', note: 'Order placed via Next.js', updatedBy: body.customerName }],
    });

    if (body.promoCode) {
      await Coupon.updateOne({ code: String(body.promoCode).toUpperCase() }, { $inc: { usedCount: 1 } });
    }

    await PaymentTransaction.create({
      transactionId: `TXN-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      orderId: order.orderId,
      customerName: order.customerName,
      phone: order.phone,
      amount: order.total,
      method: order.paymentMethod,
      gateway: order.paymentMethod === 'cod' ? 'cod' : 'pending_verification',
      status: isPaid ? 'paid' : 'pending',
      verifiedOnServer: false,
    });

    await deductOrderStock(order, body.orderType === 'walk-in' ? 'Walk-in POS' : 'Online Checkout');
    await createNotification({
      type: body.orderType === 'walk-in' ? 'walkin_order' : 'new_order',
      title: `${body.orderType === 'walk-in' ? 'Walk-in Sale' : 'New Online Order'} ${order.orderId}`,
      message: `${order.customerName} — ₹${order.total}.`,
      refId: order.orderId,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Order creation failed' }, { status: 500 });
  }
}
