import mongoose from 'mongoose';

const inventoryLogSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, index: true },
    productName: { type: String, required: true },
    variantId: { type: String, default: '' },
    variantLabel: { type: String, default: '' },
    type: {
      type: String,
      enum: ['stock_in', 'stock_out', 'adjustment', 'order_deduction', 'order_cancel_restore'],
      required: true,
    },
    qtyChange: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    referenceId: { type: String, default: '' },
    reason: { type: String, default: '' },
    adminName: { type: String, default: 'System' },
  },
  { timestamps: true }
);

inventoryLogSchema.index({ createdAt: -1 });

export const InventoryLog = mongoose.models.InventoryLog || mongoose.model('InventoryLog', inventoryLogSchema);
