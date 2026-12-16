import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/managerAdmin.controller.js';
import {
  createManagerSchema,
  managerStatusSchema,
  resetManagerPasswordSchema,
  updateManagerSchema,
} from '../validation/managerAdmin.validation.js';

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/', controller.getManager);
router.post('/', validateRequest(createManagerSchema), controller.createManager);
router.put('/:id', validateRequest(updateManagerSchema), controller.updateManager);
router.patch('/:id/status', validateRequest(managerStatusSchema), controller.updateManagerStatus);
router.post('/:id/reset-password', validateRequest(resetManagerPasswordSchema), controller.resetManagerPassword);

export default router;
