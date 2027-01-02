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

const eligibilityCriterionSchema = Joi.object({
  key: Joi.string().trim().min(1).required(),
  label: Joi.string().trim().min(1).max(150).required(),
  description: Joi.string().trim().max(300).allow('').default(''),
  type: Joi.string()
    .valid('text', 'number', 'range', 'date', 'single_select', 'multi_select', 'boolean', 'document')
    .default('text'),
  required: Joi.boolean().default(false),
  options: Joi.array().items(Joi.string().trim()).default([]),
  minValue: Joi.number().allow(null).default(null),
  maxValue: Joi.number().allow(null).default(null),
  sortOrder: Joi.number().integer().min(0).default(0),
});

const eligibilityCriteriaSchema = Joi.object({
  minAge: Joi.number().integer().min(14).max(100).allow(null, '').default(null),
  maxAge: Joi.number().integer().min(14).max(100).allow(null, '').default(null),
  education: Joi.string().trim().max(200).allow('').default(''),
  experience: Joi.string().trim().max(200).allow('').default(''),
  locations: Joi.array().items(Joi.string().trim()).default([]),
  skills: Joi.array().items(Joi.string().trim()).default([]),
  documents: Joi.array().items(Joi.string().trim()).default([]),
  customCriteria: Joi.array().items(eligibilityCriterionSchema).default([]),
}).custom((value, helpers) => {
  if (
    value.minAge != null &&
    value.minAge !== '' &&
    value.maxAge != null &&
    value.maxAge !== '' &&
    Number(value.minAge) > Number(value.maxAge)
  ) {
    return helpers.message('Minimum age cannot be greater than maximum age');
  }
  return value;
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
  referralInstructions: Joi.string().trim().allow('').optional(),
  eligibilityCriteria: eligibilityCriteriaSchema.optional(),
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
