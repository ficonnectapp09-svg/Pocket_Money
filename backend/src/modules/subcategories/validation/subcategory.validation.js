import Joi from 'joi';

export const createSubcategorySchema = Joi.object({
  categoryId: Joi.string().required(),
  name: Joi.string().trim().min(2).max(100).required(),
  slug: Joi.string().trim().max(120).optional(),
  description: Joi.string().trim().max(500).allow('').optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
  isActive: Joi.boolean().optional(),
});

export const updateSubcategorySchema = Joi.object({
  categoryId: Joi.string().optional(),
  name: Joi.string().trim().min(2).max(100).optional(),
  slug: Joi.string().trim().max(120).optional(),
  description: Joi.string().trim().max(500).allow('').optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
  isActive: Joi.boolean().optional(),
  isArchived: Joi.boolean().optional(),
});
