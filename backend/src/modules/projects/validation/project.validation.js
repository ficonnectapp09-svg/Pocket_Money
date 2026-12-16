import Joi from 'joi';
import { PROJECT_STATUSES } from '../model/Project.model.js';

const customFieldSchema = Joi.object({
  key: Joi.string().trim().required(),
  label: Joi.string().trim().required(),
  type: Joi.string()
    .valid('text', 'number', 'email', 'phone', 'dropdown', 'multi-select', 'date', 'textarea', 'file', 'checkbox', 'consent')
    .required(),
  required: Joi.boolean().default(false),
  placeholder: Joi.string().allow('').optional(),
  options: Joi.array().items(Joi.string()).default([]),
  helpText: Joi.string().allow('').optional(),
  sortOrder: Joi.number().integer().min(0).default(0),
});

export const createProjectSchema = Joi.object({
  projectCode: Joi.string().trim().min(2).max(40).required(),
  name: Joi.string().trim().min(2).max(150).required(),
  categoryId: Joi.string().allow(null, '').optional(),
  subcategoryId: Joi.string().allow(null, '').optional(),
  partnerId: Joi.string().allow(null, '').optional(),
  description: Joi.string().trim().allow('').optional(),
  imageUrl: Joi.string().trim().allow('').optional(),
  startDate: Joi.date().allow(null).optional(),
  endDate: Joi.date().allow(null).optional(),
  eligibilityConditions: Joi.string().trim().allow('').optional(),
  termsAndConditions: Joi.string().trim().allow('').optional(),
  conversionRequired: Joi.boolean().optional(),
  duplicateWindowDays: Joi.number().integer().min(0).optional(),
  status: Joi.string().valid(...PROJECT_STATUSES).default('Draft'),
  rewardAmount: Joi.number().min(0).allow(null, '').optional(),
  customFields: Joi.array().items(customFieldSchema).optional(),
});

export const updateProjectSchema = createProjectSchema.fork(
  ['projectCode', 'name', 'categoryId'],
  (s) => s.optional()
);

export const projectStatusSchema = Joi.object({
  status: Joi.string().valid(...PROJECT_STATUSES).required(),
});
