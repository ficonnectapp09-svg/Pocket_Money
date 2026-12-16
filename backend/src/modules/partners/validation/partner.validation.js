import Joi from 'joi';

export const createPartnerSchema = Joi.object({
  organizationName: Joi.string().trim().min(2).max(150).required(),
  contactPerson: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().lowercase().email().required(),
  phone: Joi.string().trim().pattern(/^[6-9]\d{9}$/).required(),
  address: Joi.string().trim().allow('').optional(),
  businessCategory: Joi.string().trim().allow('').optional(),
  agreementDetails: Joi.string().trim().allow('').optional(),
  commercialTerms: Joi.string().trim().allow('').optional(),
  notes: Joi.string().trim().allow('').optional(),
});

export const updatePartnerSchema = createPartnerSchema.fork(
  ['organizationName', 'contactPerson', 'email', 'phone'],
  (schema) => schema.optional()
);

export const partnerStatusSchema = Joi.object({
  status: Joi.string().valid('ACTIVE', 'INACTIVE').required(),
});
