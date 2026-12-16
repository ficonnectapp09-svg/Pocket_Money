import Joi from 'joi';

export const requestWithdrawalSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required(),
  payoutMethod: Joi.string().valid('BANK_TRANSFER', 'UPI').required(),
});

export const rejectWithdrawalSchema = Joi.object({
  reason: Joi.string().trim().min(3).max(500).required(),
});

export const markPaidSchema = Joi.object({
  paymentMethod: Joi.string().valid('BANK_TRANSFER', 'UPI').required(),
  utrOrReference: Joi.string().trim().min(4).max(100).required(),
  paymentDate: Joi.date().required(),
  proofUrl: Joi.string().trim().allow('', null).optional(),
  notes: Joi.string().trim().max(500).allow('', null).optional(),
  transferConfirmed: Joi.boolean().valid(true).required().messages({
    'any.only': 'Transfer confirmation is required before marking a withdrawal Paid',
  }),
});

export const markFailedSchema = Joi.object({
  reason: Joi.string().trim().min(3).max(500).required(),
});
