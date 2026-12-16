import mongoose from 'mongoose';
import { REWARD_LEVELS, REWARD_TYPES } from '../../../constants/rewardTypes.js';

const rewardConfigurationVersionSchema = new mongoose.Schema(
  {
    rewardConfigId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RewardConfiguration',
      required: true,
      index: true,
    },
    version: { type: Number, required: true },
    level: { type: String, enum: Object.values(REWARD_LEVELS), required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    subcategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subcategory', default: null },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
    campaignName: { type: String, default: null },
    rewardType: { type: String, enum: Object.values(REWARD_TYPES), required: true },
    amount: { type: Number, required: true },
    percentage: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    effectiveFrom: { type: Date, required: true },
    effectiveTo: { type: Date, default: null },
    minEligibilityNote: { type: String, default: '' },
    isActive: { type: Boolean, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    changeReason: { type: String, default: 'Initial configuration' },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'rewardConfigurationVersions' }
);

export const RewardConfigurationVersion = mongoose.model(
  'RewardConfigurationVersion',
  rewardConfigurationVersionSchema
);
