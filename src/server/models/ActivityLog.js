import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    adminName: { type: String, required: true },
    role: { type: String, default: '' },
    action: { type: String, required: true },
    module: { type: String, required: true },
    targetId: { type: String, default: '' },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

export const ActivityLog = mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema);
