import Joi from 'joi';

export const createManagerSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().lowercase().email().required(),
  mobile: Joi.string().trim().pattern(/^[6-9]\d{9}$/).required(),
  password: Joi.string().min(8).max(128).required(),
});

export const updateManagerSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(120).optional(),
  email: Joi.string().trim().lowercase().email().optional(),
  mobile: Joi.string().trim().pattern(/^[6-9]\d{9}$/).optional(),
  password: Joi.string().min(8).max(128).optional().allow(''),
});

export const managerStatusSchema = Joi.object({
  status: Joi.string().valid('ACTIVE', 'INACTIVE').required(),
});

export const resetManagerPasswordSchema = Joi.object({
  newPassword: Joi.string().min(8).max(128).required(),
});
