import Joi from 'joi';
import { ALL_ROLES } from '../../../constants/roles.js';

const indianMobileSchema = Joi.string()
  .trim()
  .pattern(/^[6-9]\d{9}$/)
  .messages({
    'string.pattern.base': 'Mobile number must be a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9',
  });

export const registerSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(120).required(),
  mobile: indianMobileSchema.required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Confirm password must match password',
  }),
  state: Joi.string().trim().min(2).max(80).required(),
  district: Joi.string().trim().min(2).max(80).required(),
  city: Joi.string().trim().min(2).max(80).required(),
  pincode: Joi.string().trim().pattern(/^\d{6}$/).required().messages({
    'string.pattern.base': 'Pincode must be a 6-digit number',
  }),
  referralCode: Joi.string().trim().max(32).allow('', null).optional(),
  termsAccepted: Joi.boolean().valid(true).required().messages({
    'any.only': 'You must accept the terms and conditions',
  }),
});

export const verifyOtpSchema = Joi.object({
  mobile: indianMobileSchema.required(),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required(),
  purpose: Joi.string().valid('REGISTER', 'FORGOT_PASSWORD').default('REGISTER'),
});

export const registerOtpSendSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(120).required(),
  mobile: indianMobileSchema.required(),
  referralCode: Joi.string().trim().max(32).allow('', null).optional(),
  teamConsentAccepted: Joi.boolean().optional(),
});

export const registerOtpVerifySchema = Joi.object({
  mobile: indianMobileSchema.required(),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required(),
});

export const loginOtpSendSchema = Joi.object({
  mobile: Joi.string()
    .trim()
    .pattern(/^(\+91[\s-]?)?[6-9]\d{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Mobile number must be a valid 10-digit Indian mobile number',
    }),
  expectedRole: Joi.string().valid(...ALL_ROLES).optional(),
});

export const loginOtpVerifySchema = Joi.object({
  mobile: Joi.string()
    .trim()
    .pattern(/^(\+91[\s-]?)?[6-9]\d{9}$/)
    .required(),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required(),
  expectedRole: Joi.string().valid(...ALL_ROLES).optional(),
});

export const loginSchema = Joi.object({
  identifier: Joi.string().trim().required().messages({
    'any.required': 'Email or mobile number is required',
  }),
  password: Joi.string().required(),
  expectedRole: Joi.string().valid(...ALL_ROLES).optional(),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().trim().required(),
});

export const logoutSchema = Joi.object({
  refreshToken: Joi.string().trim().optional(),
});

export const forgotPasswordSchema = Joi.object({
  identifier: Joi.string().trim().required(),
  expectedRole: Joi.string().valid(...ALL_ROLES).optional(),
});

export const resetPasswordSchema = Joi.object({
  identifier: Joi.string().trim().required(),
  otp: Joi.string().trim().pattern(/^\d{6}$/).required(),
  newPassword: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Confirm password must match new password',
  }),
  expectedRole: Joi.string().valid(...ALL_ROLES).optional(),
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required().messages({
    'any.only': 'Confirm password must match new password',
  }),
  revokeOtherSessions: Joi.boolean().optional(),
});
