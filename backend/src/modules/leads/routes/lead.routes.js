import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/lead.controller.js';
import { provideInfoSchema, submitLeadSchema } from '../validation/lead.validation.js';

const router = Router();
router.use(authenticate, authorize(ROLES.USER));

router.post('/', validateRequest(submitLeadSchema), controller.submit);
router.get('/my-leads', controller.myLeads);
router.get('/:id', controller.getById);
router.post('/:id/provide-info', validateRequest(provideInfoSchema), controller.provideInfo);

export default router;
