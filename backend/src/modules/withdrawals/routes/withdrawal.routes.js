import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/withdrawal.controller.js';
import {
  markFailedSchema,
  markPaidSchema,
  rejectWithdrawalSchema,
  requestWithdrawalSchema,
} from '../validation/withdrawal.validation.js';

export const userWithdrawalRoutes = Router();
userWithdrawalRoutes.use(authenticate, authorize(ROLES.USER));
userWithdrawalRoutes.post('/', validateRequest(requestWithdrawalSchema), controller.request);
userWithdrawalRoutes.get('/', controller.myWithdrawals);

export const adminWithdrawalRoutes = Router();
adminWithdrawalRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminWithdrawalRoutes.get('/', controller.adminList);
adminWithdrawalRoutes.post('/:id/approve', controller.approve);
adminWithdrawalRoutes.post('/:id/reject', validateRequest(rejectWithdrawalSchema), controller.reject);
adminWithdrawalRoutes.post('/:id/processing', controller.processing);
adminWithdrawalRoutes.post('/:id/mark-paid', validateRequest(markPaidSchema), controller.markPaid);
adminWithdrawalRoutes.post('/:id/mark-failed', validateRequest(markFailedSchema), controller.markFailed);
