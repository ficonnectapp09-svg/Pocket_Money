import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { AuditLog } from '../model/AuditLog.model.js';

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const filter = {};
    if (req.query.action) filter.action = req.query.action;
    if (req.query.actorRole) filter.actorRole = req.query.actorRole;

    const [items, total] = await Promise.all([
      AuditLog.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
      AuditLog.countDocuments(filter),
    ]);

    return ApiResponse.ok(res, items, 'Audit logs fetched', buildPaginationMeta({ total, ...pagination }));
  } catch (error) {
    return next(error);
  }
});

export default router;
