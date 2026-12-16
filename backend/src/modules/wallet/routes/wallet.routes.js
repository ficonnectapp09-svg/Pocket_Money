import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { Wallet } from '../model/Wallet.model.js';
import { WalletTransaction } from '../../transactions/model/WalletTransaction.model.js';

const router = Router();
router.use(authenticate, authorize(ROLES.USER));

router.get('/', async (req, res, next) => {
  try {
    const wallet = await Wallet.findOne({ userId: req.user.id });
    return ApiResponse.ok(
      res,
      wallet || {
        userId: req.user.id,
        totalEarned: 0,
        pendingRewards: 0,
        availableBalance: 0,
        reservedWithdrawal: 0,
        totalWithdrawn: 0,
        currency: 'INR',
      }
    );
  } catch (error) {
    return next(error);
  }
});

router.get('/transactions', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const filter = { userId: req.user.id };
    if (req.query.type) filter.type = req.query.type;

    const [items, total] = await Promise.all([
      WalletTransaction.find(filter)
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
      WalletTransaction.countDocuments(filter),
    ]);

    return ApiResponse.ok(
      res,
      items,
      'Transactions fetched',
      buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit })
    );
  } catch (error) {
    return next(error);
  }
});

export default router;
