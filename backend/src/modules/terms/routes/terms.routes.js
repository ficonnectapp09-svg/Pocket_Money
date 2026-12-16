import Joi from 'joi';
import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { TermsAndConditions } from '../model/TermsAndConditions.model.js';

const createTermsSchema = Joi.object({
  version: Joi.string().trim().required(),
  title: Joi.string().trim().required(),
  content: Joi.string().required(),
  isActive: Joi.boolean().default(true),
});

export const publicTermsRoutes = Router();
publicTermsRoutes.get('/active', async (_req, res, next) => {
  try {
    const terms = await TermsAndConditions.findOne({ isActive: true }).sort({ createdAt: -1 });
    return ApiResponse.ok(res, terms);
  } catch (error) {
    return next(error);
  }
});

export const adminTermsRoutes = Router();
adminTermsRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminTermsRoutes.get('/', async (_req, res, next) => {
  try {
    const list = await TermsAndConditions.find().sort({ createdAt: -1 });
    return ApiResponse.ok(res, list);
  } catch (error) {
    return next(error);
  }
});
adminTermsRoutes.post('/', validateRequest(createTermsSchema), async (req, res, next) => {
  try {
    if (req.body.isActive) {
      await TermsAndConditions.updateMany({}, { isActive: false });
    }
    const created = await TermsAndConditions.create({ ...req.body, publishedBy: req.user.id });
    return ApiResponse.created(res, created, 'Terms published');
  } catch (error) {
    return next(error);
  }
});
