import Joi from 'joi';
import { REWARD_LEVELS, REWARD_TYPES } from '../../../constants/rewardTypes.js';

export const createRewardSchema = Joi.object({
  level: Joi.string().valid(...Object.values(REWARD_LEVELS)).required(),
  categoryId: Joi.string().allow(null, '').optional(),
  subcategoryId: Joi.string().allow(null, '').optional(),
  projectId: Joi.string().allow(null, '').optional(),
  campaignName: Joi.string().trim().allow(null, '').optional(),
  rewardType: Joi.string().valid(...Object.values(REWARD_TYPES)).default(REWARD_TYPES.FIXED),
  amount: Joi.number().min(0).required(),
  percentage: Joi.number().min(0).max(100).optional(),
  currency: Joi.string().default('INR'),
  effectiveFrom: Joi.date().optional(),
  effectiveTo: Joi.date().allow(null).optional(),
  minEligibilityNote: Joi.string().trim().allow('').optional(),
  isActive: Joi.boolean().optional(),
  changeReason: Joi.string().trim().allow('').optional(),
});

export const updateRewardSchema = Joi.object({
  rewardType: Joi.string().valid(...Object.values(REWARD_TYPES)).optional(),
  amount: Joi.number().min(0).optional(),
  percentage: Joi.number().min(0).max(100).optional(),
  effectiveFrom: Joi.date().optional(),
  effectiveTo: Joi.date().allow(null).optional(),
  minEligibilityNote: Joi.string().trim().allow('').optional(),
  isActive: Joi.boolean().optional(),
  campaignName: Joi.string().trim().allow(null, '').optional(),
  changeReason: Joi.string().trim().allow('').optional(),
});
