import Joi from 'joi';

export const upsertRewardConfigSchema = Joi.object({
  projectId: Joi.string().allow(null, '').default(null),
  memberId: Joi.string().allow(null, '').default(null),
  sharingType: Joi.string().valid('FIXED', 'PERCENTAGE').required(),
  value: Joi.number().min(0).required(),
  note: Joi.string().trim().max(200).allow('').default(''),
});

export const distributeRewardSchema = Joi.object({
  teamEarningId: Joi.string().required(),
  amount: Joi.number().positive().optional(),
  idempotencyKey: Joi.string().trim().max(120).allow('').default(''),
  note: Joi.string().trim().max(200).allow('').default(''),
});
