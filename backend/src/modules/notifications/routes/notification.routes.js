import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { Notification } from '../model/Notification.model.js';
import { Admin } from '../../admins/model/Admin.model.js';
import { Manager } from '../../manager/model/Manager.model.js';
import { User } from '../../users/model/User.model.js';
import { ROLES } from '../../../constants/roles.js';

const MODEL_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: Admin,
  [ROLES.MANAGER]: Manager,
  [ROLES.USER]: User,
};

const router = Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const filter = { recipientId: req.user.id };
    const [items, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
      Notification.countDocuments(filter),
    ]);
    return ApiResponse.ok(res, items, 'Notifications fetched', buildPaginationMeta({ total, ...pagination }));
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipientId: req.user.id },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    if (!notif) throw ApiError.notFound('Notification not found');
    return ApiResponse.ok(res, notif, 'Notification marked as read');
  } catch (error) {
    return next(error);
  }
});

router.post('/device-token', async (req, res, next) => {
  try {
    const token = String(req.body?.token || '').trim();
    if (!token) throw ApiError.badRequest('Device token is required');
    const Model = MODEL_BY_ROLE[req.user.role];
    if (!Model) throw ApiError.unauthorized('Invalid role');
    await Model.findByIdAndUpdate(req.user.id, { $addToSet: { fcmTokens: token } });
    return ApiResponse.ok(res, { registered: true }, 'Device token registered');
  } catch (error) {
    return next(error);
  }
});

router.delete('/device-token', async (req, res, next) => {
  try {
    const token = String(req.body?.token || '').trim();
    const Model = MODEL_BY_ROLE[req.user.role];
    if (!Model) throw ApiError.unauthorized('Invalid role');
    if (token) {
      await Model.findByIdAndUpdate(req.user.id, { $pull: { fcmTokens: token } });
    }
    return ApiResponse.ok(res, { removed: true }, 'Device token removed');
  } catch (error) {
    return next(error);
  }
});

export default router;
