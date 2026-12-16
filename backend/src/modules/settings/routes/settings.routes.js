import Joi from 'joi';
import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { PlatformSettings } from '../model/PlatformSettings.model.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';

const updateSettingsSchema = Joi.object({
  minWithdrawalAmount: Joi.number().min(1).optional(),
  maxWithdrawalAmount: Joi.number().min(1).optional(),
  dailyWithdrawalLimit: Joi.number().min(1).optional(),
  supportedPayoutMethods: Joi.array().items(Joi.string().valid('BANK_TRANSFER', 'UPI')).min(1).optional(),
});

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/', async (_req, res, next) => {
  try {
    let settings = await PlatformSettings.findOne({ singletonKey: 'PLATFORM_SETTINGS' });
    if (!settings) settings = await PlatformSettings.create({ singletonKey: 'PLATFORM_SETTINGS' });
    return ApiResponse.ok(res, settings);
  } catch (error) {
    return next(error);
  }
});

router.put('/', validateRequest(updateSettingsSchema), async (req, res, next) => {
  try {
    const settings = await PlatformSettings.findOneAndUpdate(
      { singletonKey: 'PLATFORM_SETTINGS' },
      { ...req.body, updatedBy: req.user.id },
      { upsert: true, new: true }
    );
    await recordAuditLog({
      actorId: req.user.id,
      actorRole: ROLES.SUPER_ADMIN,
      action: 'PLATFORM_SETTINGS_UPDATED',
      targetCollection: 'platformSettings',
      targetId: settings._id,
      metadata: req.body,
      req,
    });
    return ApiResponse.ok(res, settings, 'Settings updated');
  } catch (error) {
    return next(error);
  }
});

export default router;
