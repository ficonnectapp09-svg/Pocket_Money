import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as controller from '../controller/verification.controller.js';
import {
  approveBankRequest,
  listManagerBankRequests,
  rejectBankRequest,
} from '../../bank-verification/service/bankVerification.service.js';
import {
  approveLeadSchema,
  markDuplicateSchema,
  rejectLeadSchema,
  requestInfoSchema,
  startVerificationSchema,
} from '../validation/verification.validation.js';

const router = Router();
router.use(authenticate, authorize(ROLES.MANAGER));

router.get('/dashboard', controller.dashboard);
router.get('/activity', controller.activity);
router.get('/leads', controller.listLeads);
router.get('/leads/:id', controller.leadDetail);
router.post('/leads/:id/start-verification', validateRequest(startVerificationSchema), controller.startVerification);
router.post('/leads/:id/approve', validateRequest(approveLeadSchema), controller.approve);
router.post('/leads/:id/reject', validateRequest(rejectLeadSchema), controller.reject);
router.post('/leads/:id/mark-duplicate', validateRequest(markDuplicateSchema), controller.markDuplicate);
router.post('/leads/:id/request-information', validateRequest(requestInfoSchema), controller.requestInfo);

router.get('/bank-verifications', async (_req, res, next) => {
  try {
    const data = await listManagerBankRequests();
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
});

router.post('/bank-verifications/:id/approve', async (req, res, next) => {
  try {
    const data = await approveBankRequest(req.params.id, req.user.id, req);
    return ApiResponse.ok(res, data, 'Bank details verified');
  } catch (error) {
    return next(error);
  }
});

router.post('/bank-verifications/:id/reject', async (req, res, next) => {
  try {
    const data = await rejectBankRequest(req.params.id, req.user.id, req.body, req);
    return ApiResponse.ok(res, data, 'Bank verification rejected');
  } catch (error) {
    return next(error);
  }
});

export default router;
