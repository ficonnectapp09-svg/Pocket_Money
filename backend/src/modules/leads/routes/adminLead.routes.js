import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { Lead } from '../../leads/model/Lead.model.js';
import { LeadVerificationLog } from '../../verification/model/LeadVerificationLog.model.js';

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.categoryId) filter.categoryId = req.query.categoryId;
    if (req.query.projectId) filter.projectId = req.query.projectId;
    if (req.query.search) {
      filter.$or = [
        { leadId: { $regex: req.query.search, $options: 'i' } },
        { 'customer.fullName': { $regex: req.query.search, $options: 'i' } },
        { 'customer.mobile': { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Lead.find(filter)
        .populate('userId', 'userId fullName mobile')
        .populate('categoryId', 'name')
        .populate('projectId', 'name projectCode')
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
      Lead.countDocuments(filter),
    ]);

    return ApiResponse.ok(
      res,
      items,
      'Admin leads fetched',
      buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit })
    );
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('userId', 'userId fullName mobile email')
      .populate('categoryId', 'name')
      .populate('subcategoryId', 'name')
      .populate('projectId', 'name projectCode');
    if (!lead) throw ApiError.notFound('Lead not found');

    const logs = await LeadVerificationLog.find({ leadId: lead._id }).sort({ createdAt: -1 });
    return ApiResponse.ok(res, { lead, verificationLogs: logs });
  } catch (error) {
    return next(error);
  }
});

export default router;
