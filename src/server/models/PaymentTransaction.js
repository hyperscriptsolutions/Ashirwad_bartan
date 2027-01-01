import mongoose from 'mongoose';

const paymentTransactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    orderId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    phone: { type: String, default: '' },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, default: 'upi' },
    gateway: { type: String, default: 'manual' },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    verifiedOnServer: { type: Boolean, default: false },
    refundAmount: { type: Number, default: 0 },
    refundNotes: { type: String, default: '' },
    rawPayload: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const PaymentTransaction = mongoose.models.PaymentTransaction || mongoose.model('PaymentTransaction', paymentTransactionSchema);
