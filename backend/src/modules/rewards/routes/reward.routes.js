import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/reward.controller.js';
import { createRewardSchema, updateRewardSchema } from '../validation/reward.validation.js';

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/', controller.list);
router.get('/history', controller.history);
router.post('/', validateRequest(createRewardSchema), controller.create);
router.put('/:id', validateRequest(updateRewardSchema), controller.update);

export default router;
