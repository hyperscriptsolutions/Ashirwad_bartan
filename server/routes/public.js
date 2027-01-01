import express from 'express';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Brand } from '../models/Brand.js';
import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { Customer } from '../models/Customer.js';
import { Review } from '../models/Review.js';
import { StoreContent } from '../models/StoreContent.js';
import { PaymentTransaction } from '../models/PaymentTransaction.js';
import { createNotification, deductOrderStock } from '../utils/audit.js';

const router = express.Router();

// GET /api/catalog — public live storefront payload
router.get('/catalog', async (_req, res, next) => {
  try {
    const [products, categories, brands, reviews, content] = await Promise.all([
      Product.find({ isActive: true }).sort({ createdAt: -1 }).lean(),
      Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      Brand.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      Review.find({ status: 'approved' }).sort({ createdAt: -1 }).lean(),
      StoreContent.findOne({ key: 'main' }).lean(),
    ]);
    res.json({ products, categories, brands, reviews, content });
  } catch (err) {
    next(err);
  }
});

// POST /api/coupons/validate
router.post('/coupons/validate', async (req, res, next) => {
  try {
    const { code, subtotal = 0, itemProductIds = [], itemCategories = [] } = req.body || {};
    const normalized = String(code || '').trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalized, isActive: true });
    if (!coupon) return res.status(404).json({ ok: false, message: 'Coupon not found or inactive.' });

    const now = new Date();
    if (coupon.startDate && now < coupon.startDate) {
      return res.status(400).json({ ok: false, message: 'This coupon is not active yet.' });
    }
    if (coupon.expiryDate && now > coupon.expiryDate) {
      return res.status(400).json({ ok: false, message: 'This coupon has expired.' });
    }
    if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ ok: false, message: 'Coupon usage limit reached.' });
    }
    if (subtotal < coupon.minOrderAmount) {
      return res.status(400).json({
        ok: false,
        message: `Minimum order of ₹${coupon.minOrderAmount} required.`,
      });
    }
    if (coupon.productIds.length > 0 && !itemProductIds.some((id) => coupon.productIds.includes(id))) {
      return res.status(400).json({ ok: false, message: 'Coupon does not apply to items in your cart.' });
    }
    if (coupon.categorySlugs.length > 0 && !itemCategories.some((c) => coupon.categorySlugs.includes(c))) {
      return res.status(400).json({ ok: false, message: 'Coupon does not apply to these categories.' });
    }

    let discount = 0;
    if (coupon.type === 'percent') {
      discount = Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount || Infinity);
    } else if (coupon.type === 'fixed') {
      discount = Math.min(coupon.value, subtotal);
    }

    res.json({
      ok: true,
      code: coupon.code,
      type: coupon.type,
      discount,
      freeShipping: coupon.type === 'free_shipping',
      label: coupon.label || `${coupon.code} applied`,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders — public storefront order creation
router.post('/orders', async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!body.customerName || !body.phone || !Array.isArray(body.items) || body.items.length === 0) {
      return res.status(400).json({ error: 'Customer name, phone, and at least one item are required.' });
    }

    // Check blocked customer
    const cleanPhone = String(body.phone).replace(/\D/g, '').slice(-10) || String(body.phone).trim();
    const existingCustomer = await Customer.findOne({ phone: cleanPhone });
    if (existingCustomer?.isBlocked) {
      return res.status(403).json({ error: 'This customer account is blocked. Please contact the store.' });
    }

    const orderId = body.orderId || `AB-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    // Upsert customer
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
      orderType: 'online',
      customerId: customer._id,
      customerName: body.customerName,
      phone: cleanPhone,
      email: body.email || '',
      address: body.address || '',
      city: body.city || 'Bahadurgarh',
      pincode: body.pincode || '124507',
      deliveryMethod: body.deliveryMethod || 'delivery',
      items: body.items.map((it) => ({
        productId: String(it.productId || it.name),
        name: it.name,
        sku: it.sku || '',
        variantId: it.variantId || '',
        variantLabel: it.variantLabel || 'Standard',
        quantity: Number(it.quantity) || 1,
        price: Number(it.price) || 0,
        gstPercent: Number(it.gstPercent) || 12,
        image: it.imageBase || it.image || '',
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
      status: 'Pending',
      statusHistory: [{ status: 'Pending', note: 'Online order placed', updatedBy: body.customerName }],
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

    await deductOrderStock(order, 'Online Checkout');

    await createNotification({
      type: 'new_order',
      title: `New Online Order ${order.orderId}`,
      message: `${order.customerName} placed an order of ₹${order.total}.`,
      refId: order.orderId,
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews — public customer review submission (pending moderation)
router.post('/reviews', async (req, res, next) => {
  try {
    const { productId, productName, author, city, rating, title, comment } = req.body || {};
    if (!productId || !author || !comment) {
      return res.status(400).json({ error: 'Product, author, and comment are required.' });
    }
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
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

export default router;
