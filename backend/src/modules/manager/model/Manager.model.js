import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../../../constants/roles.js';
import { generateId } from '../../../utils/generateId.js';

const refreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

/**
 * Enforces the non-negotiable business rule:
 * Exactly ONE common Manager account across the entire platform.
 * The unique `singletonKey` guarantees at the MongoDB level that a second Manager cannot exist.
 */
const managerSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'SINGLE_COMMON_MANAGER',
      immutable: true,
      unique: true,
    },
    managerId: {
      type: String,
      unique: true,
      default: () => generateId('MGR'),
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Mobile number must be a valid 10-digit Indian mobile number'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: [ROLES.MANAGER],
      default: ROLES.MANAGER,
      immutable: true,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE'],
      default: 'ACTIVE',
    },
    otpCodeHash: { type: String, select: false, default: null },
    otpExpiresAt: { type: Date, select: false, default: null },
    otpAttempts: { type: Number, select: false, default: 0 },
    otpLastSentAt: { type: Date, select: false, default: null },
    otpPurpose: {
      type: String,
      enum: ['REGISTER', 'LOGIN', 'FORGOT_PASSWORD', null],
      select: false,
      default: null,
    },
    fcmTokens: {
      type: [String],
      default: [],
      select: false,
    },
    refreshTokens: {
      type: [refreshTokenSchema],
      select: false,
      default: [],
    },
    fcmTokens: {
      type: [String],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    lastLoginAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: 'manager',
  }
);

managerSchema.methods.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

export const Manager = mongoose.model('Manager', managerSchema);
