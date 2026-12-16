import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/partner.controller.js';
import {
  createPartnerSchema,
  partnerStatusSchema,
  updatePartnerSchema,
} from '../validation/partner.validation.js';

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/', controller.list);
router.post('/', validateRequest(createPartnerSchema), controller.create);
router.put('/:id', validateRequest(updatePartnerSchema), controller.update);
router.patch('/:id/status', validateRequest(partnerStatusSchema), controller.updateStatus);

export default router;
