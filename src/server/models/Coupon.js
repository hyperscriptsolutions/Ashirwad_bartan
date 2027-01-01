import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    label: { type: String, default: '' },
    type: {
      type: String,
      enum: ['percent', 'fixed', 'free_shipping', 'bogo'],
      default: 'percent',
    },
    value: { type: Number, default: 10, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: 1000, min: 0 },
    startDate: { type: Date },
    expiryDate: { type: Date },
    usageLimit: { type: Number, default: 0 }, // 0 = unlimited
    perCustomerLimit: { type: Number, default: 0 },
    usedCount: { type: Number, default: 0 },
    productIds: { type: [String], default: [] },
    categorySlugs: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);
