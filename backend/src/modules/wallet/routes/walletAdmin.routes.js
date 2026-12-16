import Joi from 'joi';
import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import { TRANSACTION_TYPES } from '../../../constants/transactionTypes.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { ApiError } from '../../../utils/ApiError.js';
import { Wallet } from '../model/Wallet.model.js';
import { WalletTransaction } from '../../transactions/model/WalletTransaction.model.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';

const adjustSchema = Joi.object({
  userId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  direction: Joi.string().valid('CREDIT', 'DEBIT').required(),
  reason: Joi.string().trim().min(5).max(500).required(),
});

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/overview', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const [wallets, total, totals] = await Promise.all([
      Wallet.find()
        .populate('userId', 'userId fullName mobile email')
        .sort({ availableBalance: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
      Wallet.countDocuments(),
      Wallet.aggregate([
        {
          $group: {
            _id: null,
            totalEarned: { $sum: '$totalEarned' },
            availableBalance: { $sum: '$availableBalance' },
            reservedWithdrawal: { $sum: '$reservedWithdrawal' },
            totalWithdrawn: { $sum: '$totalWithdrawn' },
          },
        },
      ]),
    ]);

    return ApiResponse.ok(
      res,
      {
        summary: totals[0] || { totalEarned: 0, availableBalance: 0, reservedWithdrawal: 0, totalWithdrawn: 0 },
        wallets,
      },
      'Wallet overview fetched',
      buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit })
    );
  } catch (error) {
    return next(error);
  }
});

router.get('/transactions', async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    const [items, total] = await Promise.all([
      WalletTransaction.find(filter)
        .populate('userId', 'userId fullName mobile')
        .sort({ createdAt: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit),
      WalletTransaction.countDocuments(filter),
    ]);
    return ApiResponse.ok(
      res,
      items,
      'Ledger transactions fetched',
      buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit })
    );
  } catch (error) {
    return next(error);
  }
});

router.post('/adjust', validateRequest(adjustSchema), async (req, res, next) => {
  try {
    const { userId, amount, direction, reason } = req.body;
    const delta = direction === 'CREDIT' ? amount : -amount;

    const query = direction === 'DEBIT' ? { userId, availableBalance: { $gte: amount } } : { userId };
    const wallet = await Wallet.findOneAndUpdate(
      query,
      {
        $setOnInsert: { userId, currency: 'INR' },
        $inc: {
          availableBalance: delta,
          ...(direction === 'CREDIT' ? { totalEarned: amount } : {}),
        },
      },
      { upsert: direction === 'CREDIT', new: true }
    );

    if (!wallet) {
      throw ApiError.badRequest('Wallet not found or insufficient balance for debit adjustment');
    }

    const txn = await WalletTransaction.create({
      userId,
      walletId: wallet._id,
      type: TRANSACTION_TYPES.ADMIN_ADJUSTMENT,
      amount,
      currency: wallet.currency,
      referenceId: `${userId}-${Date.now()}`,
      referenceModel: 'AdminAdjustment',
      description: `Admin ${direction}: ${reason}`,
      status: 'COMPLETED',
      authorizedBy: req.user.id,
      authorizedByRole: ROLES.SUPER_ADMIN,
      balanceAfter: wallet.availableBalance,
    });

    await recordAuditLog({
      actorId: req.user.id,
      actorRole: ROLES.SUPER_ADMIN,
      action: `WALLET_ADMIN_${direction}`,
      targetCollection: 'wallets',
      targetId: wallet._id,
      reason,
      metadata: { amount, userId, transactionId: txn.transactionId },
      req,
    });

    return ApiResponse.ok(res, { wallet, transaction: txn }, 'Wallet adjusted successfully');
  } catch (error) {
    return next(error);
  }
});

export default router;
