import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../config/constants.js';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    sku: { type: String, default: '' },
    variantId: { type: String, default: '' },
    variantLabel: { type: String, default: 'Standard' },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    gstPercent: { type: Number, default: 12 },
    image: { type: String, default: '' },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    note: { type: String, default: '' },
    updatedBy: { type: String, default: 'System' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    orderType: { type: String, enum: ['online', 'walk-in'], default: 'online', index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    customerName: { type: String, required: true },
    phone: { type: String, required: true, index: true },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: 'Bahadurgarh' },
    pincode: { type: String, default: '124507' },
    deliveryMethod: { type: String, enum: ['delivery', 'pickup'], default: 'delivery' },
    items: { type: [orderItemSchema], default: [] },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    promoCode: { type: String, default: '' },
    gstAmount: { type: Number, default: 0, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ['upi', 'card', 'netbanking', 'cod', 'cash', 'other'], default: 'upi' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
    paymentDetail: { type: String, default: '' },
    paymentTransactionId: { type: String, default: '' },
    status: { type: String, enum: ORDER_STATUSES, default: 'Pending', index: true },
    statusHistory: { type: [statusHistorySchema], default: [] },
    courierPartner: { type: String, default: '' },
    trackingId: { type: String, default: '' },
    awbNumber: { type: String, default: '' },
    shippingStatus: { type: String, default: 'Not Shipped' },
    stockDeducted: { type: Boolean, default: false },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
