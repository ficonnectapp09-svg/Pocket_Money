import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { Notification } from '../model/Notification.model.js';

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

export default router;
