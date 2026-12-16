import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/category.controller.js';
import {
  categoryStatusSchema,
  createCategorySchema,
  updateCategorySchema,
} from '../validation/category.validation.js';

export const publicCategoryRoutes = Router();
publicCategoryRoutes.get('/', controller.listPublic);

export const adminCategoryRoutes = Router();
adminCategoryRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminCategoryRoutes.get('/', controller.listPublic);
adminCategoryRoutes.post('/', validateRequest(createCategorySchema), controller.create);
adminCategoryRoutes.put('/:id', validateRequest(updateCategorySchema), controller.update);
adminCategoryRoutes.patch('/:id/status', validateRequest(categoryStatusSchema), controller.updateStatus);
