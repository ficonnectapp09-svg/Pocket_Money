import Joi from 'joi';
import {
  BANNER_ACTION_TYPES,
  BANNER_AUDIENCES,
  BANNER_STATUSES,
} from '../model/Banner.model.js';

const safeUrlOrPath = Joi.string()
  .trim()
  .allow('')
  .custom((value, helpers) => {
    if (!value) return value;
    const isInternal = value.startsWith('/') && !value.startsWith('//');
    const isHttp = /^https?:\/\//i.test(value);
    if (!isInternal && !isHttp) {
      return helpers.message('Target URL must be a valid internal path (/...) or http(s) URL');
    }
    return value;
  });

export const createBannerSchema = Joi.object({
  title: Joi.string().trim().min(2).max(140).required(),
  description: Joi.string().trim().max(400).allow('').default(''),
  desktopImageUrl: Joi.string().trim().min(4).required(),
  mobileImageUrl: Joi.string().trim().allow('').default(''),
  actionLabel: Joi.string().trim().max(40).allow('').default(''),
  actionType: Joi.string().valid(...BANNER_ACTION_TYPES).default('NONE'),
  projectId: Joi.string().allow(null, '').default(null),
  targetUrl: safeUrlOrPath.default(''),
  priority: Joi.number().integer().min(0).default(0),
  targetAudience: Joi.string().valid(...BANNER_AUDIENCES).default('ALL'),
  startDate: Joi.date().allow(null, '').default(null),
  endDate: Joi.date().allow(null, '').default(null),
  status: Joi.string().valid(...BANNER_STATUSES).default('Active'),
});

export const updateBannerSchema = createBannerSchema.fork(
  ['title', 'desktopImageUrl'],
  (s) => s.optional()
);

export const bannerStatusSchema = Joi.object({
  status: Joi.string().valid(...BANNER_STATUSES).required(),
});

export const reorderBannersSchema = Joi.object({
  orders: Joi.array()
    .items(
      Joi.object({
        id: Joi.string().required(),
        priority: Joi.number().integer().min(0).required(),
      })
    )
    .min(1)
    .required(),
});
