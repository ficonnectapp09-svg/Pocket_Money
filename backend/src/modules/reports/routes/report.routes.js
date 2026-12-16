import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { Wallet } from '../../wallet/model/Wallet.model.js';
import { WithdrawalRequest } from '../../withdrawals/model/WithdrawalRequest.model.js';
import { PaymentRecord } from '../../payments/model/PaymentRecord.model.js';
import { Lead } from '../../leads/model/Lead.model.js';

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/leads-csv', async (_req, res, next) => {
  try {
    const leads = await Lead.find()
      .populate('projectId', 'name projectCode')
      .populate('userId', 'userId fullName')
      .sort({ createdAt: -1 })
      .limit(5000);

    const header = 'LeadID,CustomerName,CustomerMobile,Project,User,Status,RewardAmount,Credited,CreatedAt';
    const rows = leads.map((l) =>
      [
        l.leadId,
        `"${(l.customer?.fullName || '').replace(/"/g, '""')}"`,
        l.customer?.mobile || '',
        `"${(l.projectId?.name || '').replace(/"/g, '""')}"`,
        `"${(l.userId?.fullName || '').replace(/"/g, '""')}"`,
        l.status,
        l.rewardSnapshot?.amount ?? 0,
        l.rewardCredited ? 'YES' : 'NO',
        l.createdAt?.toISOString() || '',
      ].join(',')
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="pocket-money-leads.csv"');
    return res.status(200).send([header, ...rows].join('\n'));
  } catch (error) {
    return next(error);
  }
});

router.get('/financial', async (_req, res, next) => {
  try {
    const [walletAgg, withdrawalsByStatus, paidCount] = await Promise.all([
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
      WithdrawalRequest.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' } } },
      ]),
      PaymentRecord.countDocuments({ status: 'CONFIRMED' }),
    ]);

    return ApiResponse.ok(res, {
      wallets: walletAgg[0] || {
        totalEarned: 0,
        availableBalance: 0,
        reservedWithdrawal: 0,
        totalWithdrawn: 0,
      },
      withdrawalsByStatus,
      confirmedPayments: paidCount,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
