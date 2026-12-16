import Joi from 'joi';

export const startVerificationSchema = Joi.object({
  internalNotes: Joi.string().trim().max(1000).allow('', null).optional(),
});

export const approveLeadSchema = Joi.object({
  genuineCustomer: Joi.boolean().valid(true).required(),
  validContact: Joi.boolean().valid(true).required(),
  customerInterest: Joi.boolean().valid(true).required(),
  projectEligible: Joi.boolean().valid(true).required(),
  consentConfirmed: Joi.boolean().valid(true).required(),
  remarks: Joi.string().trim().min(3).max(1000).required(),
  internalNotes: Joi.string().trim().max(1000).allow('', null).optional(),
});

export const rejectLeadSchema = Joi.object({
  reason: Joi.string().trim().min(3).max(1000).required(),
  internalNotes: Joi.string().trim().max(1000).allow('', null).optional(),
});

export const markDuplicateSchema = Joi.object({
  duplicateReason: Joi.string().trim().min(3).max(500).required(),
  duplicateOfLeadId: Joi.string().allow('', null).optional(),
  notes: Joi.string().trim().max(1000).allow('', null).optional(),
});

export const requestInfoSchema = Joi.object({
  message: Joi.string().trim().min(5).max(1000).required(),
  internalNotes: Joi.string().trim().max(1000).allow('', null).optional(),
});
