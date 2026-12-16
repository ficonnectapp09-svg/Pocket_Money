import Joi from 'joi';
import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/userAdmin.controller.js';

const userStatusSchema = Joi.object({
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'SUSPENDED').required(),
  reason: Joi.string().trim().max(300).allow('', null).optional(),
});

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/', controller.list);
router.get('/:id', controller.getById);
router.patch('/:id/status', validateRequest(userStatusSchema), controller.updateStatus);

export default router;
