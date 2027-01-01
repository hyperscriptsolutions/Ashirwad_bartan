import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        'new_order',
        'walkin_order',
        'payment_failed',
        'low_stock',
        'out_of_stock',
        'order_cancelled',
        'refund_request',
        'new_customer',
        'new_review',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    refId: { type: String, default: '' },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

notificationSchema.index({ createdAt: -1 });

export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
