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

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      unique: true,
      default: () => generateId('USR'),
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Mobile number must be a valid 10-digit Indian mobile number'],
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
    role: {
      type: String,
      enum: [ROLES.USER],
      default: ROLES.USER,
      immutable: true,
    },
    state: { type: String, trim: true, default: '' },
    district: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    pincode: {
      type: String,
      trim: true,
      default: '',
      match: [/^(\d{6})?$/, 'Pincode must be 6 digits'],
    },
    referralCode: { type: String, trim: true, default: null },
    ownReferralCode: {
      type: String,
      unique: true,
      sparse: true,
    },
    teamOwnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    teamJoinedAt: { type: Date, default: null },
    teamConsentAccepted: { type: Boolean, default: false },
    termsAccepted: { type: Boolean, default: true },
    termsAcceptedAt: { type: Date, default: Date.now },
    isOtpVerified: { type: Boolean, default: false },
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
    status: {
      type: String,
      enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
      default: 'ACTIVE',
      index: true,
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
    bankDetails: {
      accountHolderName: { type: String, trim: true, default: '' },
      accountNumber: { type: String, trim: true, default: '' },
      ifscCode: { type: String, trim: true, uppercase: true, default: '' },
      bankName: { type: String, trim: true, default: '' },
      accountType: { type: String, enum: ['SAVINGS', 'CURRENT', ''], default: 'SAVINGS' },
      upiId: { type: String, trim: true, default: '' },
      verificationStatus: {
        type: String,
        enum: ['Not Added', 'Pending Review', 'Verified', 'Rejected', 'Change Requested'],
        default: 'Not Added',
      },
      verifiedAt: { type: Date, default: null },
      verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Manager', default: null },
      rejectionReason: { type: String, trim: true, default: '' },
      updatedAt: { type: Date, default: null },
    },
    lastLoginAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

userSchema.methods.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
