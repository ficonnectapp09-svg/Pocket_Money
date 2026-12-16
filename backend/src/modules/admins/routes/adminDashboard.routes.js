import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { ROLES } from '../../../constants/roles.js';
import { LEAD_STATUS } from '../../../constants/leadStatus.js';
import { WITHDRAWAL_STATUS } from '../../../constants/withdrawalStatus.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { User } from '../../users/model/User.model.js';
import { Category } from '../../categories/model/Category.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { Manager } from '../../manager/model/Manager.model.js';
import { Partner } from '../../partners/model/Partner.model.js';
import { Lead } from '../../leads/model/Lead.model.js';
import { Wallet } from '../../wallet/model/Wallet.model.js';
import { WithdrawalRequest } from '../../withdrawals/model/WithdrawalRequest.model.js';
import { AuditLog } from '../../audit-logs/model/AuditLog.model.js';

const router = Router();
router.use(authenticate, authorize(ROLES.SUPER_ADMIN));

router.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      activeCategories,
      totalProjects,
      activeProjects,
      totalPartners,
      totalManagers,
      manager,
      recentActivities,
      totalLeads,
      pendingLeads,
      underVerificationLeads,
      approvedLeads,
      rejectedLeads,
      duplicateLeads,
      walletAgg,
      totalWithdrawals,
      pendingWithdrawals,
      approvedWithdrawals,
      paidWithdrawalsAgg,
      recentLeads,
      recentWithdrawals,
      recentUsers,
      leadsByCategoryAgg,
      leadsByProjectAgg,
      monthlyLeadsAgg,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'ACTIVE' }),
      User.countDocuments({ status: { $ne: 'ACTIVE' } }),
      Category.countDocuments({ isActive: true, isArchived: false }),
      Project.countDocuments(),
      Project.countDocuments({ status: 'Active' }),
      Partner.countDocuments({ status: 'ACTIVE' }),
      Manager.countDocuments(),
      Manager.findOne({ singletonKey: 'SINGLE_COMMON_MANAGER' }).select('fullName email status lastLoginAt'),
      AuditLog.find().sort({ createdAt: -1 }).limit(8),
      Lead.countDocuments(),
      Lead.countDocuments({
        status: { $in: [LEAD_STATUS.SUBMITTED, LEAD_STATUS.PENDING, LEAD_STATUS.PENDING_ASSIGNMENT] },
      }),
      Lead.countDocuments({ status: LEAD_STATUS.UNDER_VERIFICATION }),
      Lead.countDocuments({ status: LEAD_STATUS.APPROVED }),
      Lead.countDocuments({ status: LEAD_STATUS.REJECTED }),
      Lead.countDocuments({ status: LEAD_STATUS.DUPLICATE }),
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
      WithdrawalRequest.countDocuments(),
      WithdrawalRequest.countDocuments({
        status: { $in: [WITHDRAWAL_STATUS.PENDING, WITHDRAWAL_STATUS.UNDER_REVIEW, WITHDRAWAL_STATUS.PROCESSING] },
      }),
      WithdrawalRequest.countDocuments({ status: WITHDRAWAL_STATUS.APPROVED }),
      WithdrawalRequest.aggregate([
        { $match: { status: WITHDRAWAL_STATUS.PAID } },
        { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } },
      ]),
      Lead.find()
        .populate('userId', 'userId fullName mobile')
        .populate('projectId', 'name projectCode')
        .populate('categoryId', 'name')
        .sort({ createdAt: -1 })
        .limit(10),
      WithdrawalRequest.find()
        .populate('userId', 'fullName')
        .sort({ createdAt: -1 })
        .limit(5),
      User.find().select('userId fullName mobile status createdAt').sort({ createdAt: -1 }).limit(5),
      Lead.aggregate([
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
        { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
        { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
        { $project: { name: { $ifNull: ['$cat.name', 'Uncategorized'] }, count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      Lead.aggregate([
        {
          $group: {
            _id: '$projectId',
            count: { $sum: 1 },
            approved: { $sum: { $cond: [{ $eq: ['$status', LEAD_STATUS.APPROVED] }, 1, 0] } },
          },
        },
        { $lookup: { from: 'projects', localField: '_id', foreignField: '_id', as: 'proj' } },
        { $unwind: { path: '$proj', preserveNullAndEmptyArrays: true } },
        { $project: { name: { $ifNull: ['$proj.name', 'Unknown Project'] }, projectCode: '$proj.projectCode', count: 1, approved: 1 } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Lead.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            submitted: { $sum: 1 },
            approved: {
              $sum: { $cond: [{ $eq: ['$status', LEAD_STATUS.APPROVED] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 6 },
      ]),
    ]);

    return ApiResponse.ok(res, {
      users: { total: totalUsers, active: activeUsers, inactive: inactiveUsers },
      categories: { active: activeCategories },
      projects: { total: totalProjects, active: activeProjects },
      partners: { active: totalPartners },
      managers: { total: totalManagers },
      manager: manager || null,
      leads: {
        total: totalLeads,
        pending: pendingLeads,
        underVerification: underVerificationLeads,
        approved: approvedLeads,
        rejected: rejectedLeads,
        duplicate: duplicateLeads,
      },
      wallets: walletAgg[0] || {
        totalEarned: 0,
        availableBalance: 0,
        reservedWithdrawal: 0,
        totalWithdrawn: 0,
      },
      withdrawals: {
        total: totalWithdrawals,
        pending: pendingWithdrawals,
        approved: approvedWithdrawals,
        paidCount: paidWithdrawalsAgg[0]?.count || 0,
        paidAmount: paidWithdrawalsAgg[0]?.amount || 0,
      },
      charts: {
        leadsByCategory: leadsByCategoryAgg,
        leadsByProject: leadsByProjectAgg,
        monthlyLeads: monthlyLeadsAgg,
      },
      recentLeads,
      recentWithdrawals,
      recentUsers,
      recentActivities,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
