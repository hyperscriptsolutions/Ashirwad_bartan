import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true, index: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    address: { type: String, default: '' },
    city: { type: String, default: 'Bahadurgarh' },
    pincode: { type: String, default: '124507' },
    isBlocked: { type: Boolean, default: false },
    totalOrders: { type: Number, default: 0 },
    totalSpent: { type: Number, default: 0 },
    lastOrderAt: { type: Date },
  },
  { timestamps: true }
);

export const Customer = mongoose.models.Customer || mongoose.model('Customer', customerSchema);
