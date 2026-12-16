import mongoose from 'mongoose';
import { REWARD_LEVELS, REWARD_TYPES } from '../../../constants/rewardTypes.js';

const rewardConfigurationSchema = new mongoose.Schema(
  {
    level: {
      type: String,
      enum: Object.values(REWARD_LEVELS),
      required: true,
      index: true,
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
      default: null,
      index: true,
    },
    campaignName: { type: String, trim: true, default: null },
    rewardType: {
      type: String,
      enum: Object.values(REWARD_TYPES),
      default: REWARD_TYPES.FIXED,
    },
    amount: { type: Number, required: true, min: 0 },
    percentage: { type: Number, default: 0, min: 0, max: 100 },
    currency: { type: String, default: 'INR' },
    effectiveFrom: { type: Date, default: Date.now },
    effectiveTo: { type: Date, default: null },
    minEligibilityNote: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true, index: true },
    version: { type: Number, default: 1 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'rewardConfigurations' }
);

export const RewardConfiguration = mongoose.model('RewardConfiguration', rewardConfigurationSchema);
