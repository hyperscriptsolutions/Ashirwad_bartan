import mongoose from 'mongoose';
import { ADMIN_ROLES, ROLE_DEFAULT_PERMISSIONS } from '../config/constants.js';

const loginEntrySchema = new mongoose.Schema(
  {
    at: { type: Date, default: Date.now },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { _id: false }
);

const adminUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ADMIN_ROLES, default: 'store_manager' },
    permissions: {
      type: [String],
      default: function () {
        return ROLE_DEFAULT_PERMISSIONS[this.role] || [];
      },
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    loginHistory: { type: [loginEntrySchema], default: [] },
  },
  { timestamps: true }
);

export const AdminUser = mongoose.models.AdminUser || mongoose.model('AdminUser', adminUserSchema);
