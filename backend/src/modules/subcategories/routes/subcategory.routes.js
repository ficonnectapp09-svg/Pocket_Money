import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/subcategory.controller.js';
import {
  createSubcategorySchema,
  updateSubcategorySchema,
} from '../validation/subcategory.validation.js';

export const publicSubcategoryRoutes = Router();
publicSubcategoryRoutes.get('/', controller.listPublic);

export const adminSubcategoryRoutes = Router();
adminSubcategoryRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminSubcategoryRoutes.get('/', controller.listPublic);
adminSubcategoryRoutes.post('/', validateRequest(createSubcategorySchema), controller.create);
adminSubcategoryRoutes.put('/:id', validateRequest(updateSubcategorySchema), controller.update);
