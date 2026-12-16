import Joi from 'joi';

export const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  slug: Joi.string().trim().max(120).optional(),
  description: Joi.string().trim().max(500).allow('').optional(),
  imageUrl: Joi.string().trim().allow('').optional(),
  icon: Joi.string().trim().max(50).optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
  isActive: Joi.boolean().optional(),
});

export const updateCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  slug: Joi.string().trim().max(120).optional(),
  description: Joi.string().trim().max(500).allow('').optional(),
  imageUrl: Joi.string().trim().allow('').optional(),
  icon: Joi.string().trim().max(50).optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
  isArchived: Joi.boolean().optional(),
});

export const categoryStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});
