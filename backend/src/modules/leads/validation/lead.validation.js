import Joi from 'joi';

export const submitLeadSchema = Joi.object({
  projectId: Joi.string().required(),
  customer: Joi.object({
    fullName: Joi.string().trim().min(2).max(120).required(),
    mobile: Joi.string().trim().pattern(/^[6-9]\d{9}$/).required().messages({
      'string.pattern.base': 'Customer mobile must be a valid 10-digit Indian mobile number',
    }),
    email: Joi.string().trim().lowercase().email().allow('', null).optional(),
    state: Joi.string().trim().min(2).max(80).required(),
    district: Joi.string().trim().min(2).max(80).required(),
    city: Joi.string().trim().min(2).max(80).required(),
    pincode: Joi.string().trim().pattern(/^\d{6}$/).required(),
    age: Joi.number().integer().min(14).max(100).allow(null, '').optional(),
    interest: Joi.string().trim().max(300).allow('', null).optional(),
    description: Joi.string().trim().max(1500).allow('', null).optional(),
  }).required(),
  customFieldsData: Joi.object().unknown(true).default({}),
  eligibilityAnswers: Joi.object().unknown(true).default({}),
  consent: Joi.object({
    obtained: Joi.boolean().valid(true).required().messages({
      'any.only': 'Customer consent must be obtained before submitting a lead',
    }),
    consentText: Joi.string().trim().max(500).optional(),
  }).required(),
});

export const provideInfoSchema = Joi.object({
  remarks: Joi.string().trim().min(3).max(1500).required(),
  customFieldsData: Joi.object().unknown(true).optional(),
});
