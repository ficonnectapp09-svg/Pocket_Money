import mongoose from 'mongoose';
import { ALL_LEAD_STATUSES, LEAD_STATUS } from '../../../constants/leadStatus.js';
import { ALL_ROLES } from '../../../constants/roles.js';
import { REWARD_LEVELS, REWARD_TYPES } from '../../../constants/rewardTypes.js';
import { generateId } from '../../../utils/generateId.js';

const rewardSnapshotSchema = new mongoose.Schema(
  {
    rewardConfigId: { type: mongoose.Schema.Types.ObjectId, ref: 'RewardConfiguration', default: null },
    version: { type: Number, default: 1 },
    level: { type: String, enum: Object.values(REWARD_LEVELS), required: true },
    rewardType: { type: String, enum: Object.values(REWARD_TYPES), default: REWARD_TYPES.FIXED },
    amount: { type: Number, required: true, min: 0 },
    percentage: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    minEligibilityNote: { type: String, default: '' },
    snapshotAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ALL_LEAD_STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
    changedByRole: { type: String, enum: [...ALL_ROLES, 'SYSTEM'], required: true },
    remarks: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const leadSchema = new mongoose.Schema(
  {
    leadId: {
      type: String,
      unique: true,
      default: () => generateId('LD'),
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    teamOwnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    teamSharingSnapshot: {
      sharingType: { type: String, enum: ['FIXED', 'PERCENTAGE', null], default: null },
      value: { type: Number, default: 0 },
      memberShareAmount: { type: Number, default: 0 },
    },
    eligibilitySnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },
    subcategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subcategory',
      default: null,
      index: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    customer: {
      fullName: { type: String, required: true, trim: true },
      mobile: {
        type: String,
        required: true,
        trim: true,
        match: [/^[6-9]\d{9}$/, 'Customer mobile must be a valid 10-digit Indian mobile number'],
      },
      normalizedMobile: { type: String, required: true, index: true },
      email: { type: String, trim: true, lowercase: true, default: '' },
      state: { type: String, required: true, trim: true },
      district: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      pincode: {
        type: String,
        required: true,
        trim: true,
        match: [/^\d{6}$/, 'Pincode must be 6 digits'],
      },
      interest: { type: String, trim: true, default: '' },
      description: { type: String, trim: true, default: '' },
    },
    customFieldsData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    consent: {
      obtained: { type: Boolean, required: true },
      consentText: { type: String, default: 'Customer consent confirmed by referring user.' },
      obtainedAt: { type: Date, default: Date.now },
    },
    rewardSnapshot: {
      type: rewardSnapshotSchema,
      default: null,
    },
    rewardCredited: {
      type: Boolean,
      default: false,
      index: true,
    },
    rewardCreditedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ALL_LEAD_STATUSES,
      default: LEAD_STATUS.SUBMITTED,
      index: true,
    },
    duplicateOfLeadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      default: null,
    },
    duplicateReason: {
      type: String,
      default: null,
    },
    publicRemarks: {
      type: String,
      default: '',
    },
    internalNotes: {
      type: String,
      default: '',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manager',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'leads',
  }
);

leadSchema.index({ 'customer.normalizedMobile': 1, projectId: 1, createdAt: -1 });
leadSchema.index({ status: 1, createdAt: -1 });

export const Lead = mongoose.model('Lead', leadSchema);
