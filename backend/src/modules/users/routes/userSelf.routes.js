import Joi from 'joi';
import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import { LEAD_STATUS } from '../../../constants/leadStatus.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { User } from '../model/User.model.js';
import { Lead } from '../../leads/model/Lead.model.js';
import { Wallet } from '../../wallet/model/Wallet.model.js';
import { WalletTransaction } from '../../transactions/model/WalletTransaction.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { resolveEffectiveRewardForProject } from '../../rewards/service/reward.service.js';
import { emitPlatformEvent } from '../../../config/socket.js';
import {
  getUserBankStatus,
  submitBankVerificationRequest,
} from '../../bank-verification/service/bankVerification.service.js';

const bankDetailsSchema = Joi.object({
  accountHolderName: Joi.string().trim().min(2).max(120).required(),
  accountNumber: Joi.string().trim().min(6).max(30).required(),
  confirmAccountNumber: Joi.string().trim().min(6).max(30).optional(),
  ifscCode: Joi.string().trim().uppercase().pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/).required().messages({
    'string.pattern.base': 'Invalid IFSC code format',
  }),
  bankName: Joi.string().trim().min(2).max(120).required(),
  accountType: Joi.string().valid('SAVINGS', 'CURRENT').default('SAVINGS'),
  upiId: Joi.string().trim().max(100).allow('').optional(),
});

const profileUpdateSchema = Joi.object({
  fullName: Joi.string().trim().min(2).max(120).optional(),
  state: Joi.string().trim().min(2).max(80).optional(),
  district: Joi.string().trim().min(2).max(80).optional(),
  city: Joi.string().trim().min(2).max(80).optional(),
  pincode: Joi.string().trim().pattern(/^\d{6}$/).optional().messages({
    'string.pattern.base': 'Pincode must be 6 digits',
  }),
}).min(1);

const router = Router();
router.use(authenticate, authorize(ROLES.USER));

router.get('/dashboard', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [
      totalLeads,
      pendingLeads,
      underVerification,
      approvedLeads,
      rejectedLeads,
      recentLeads,
      wallet,
      recentTransactions,
      activeProjects,
    ] = await Promise.all([
      Lead.countDocuments({ userId }),
      Lead.countDocuments({ userId, status: { $in: [LEAD_STATUS.SUBMITTED, LEAD_STATUS.PENDING, LEAD_STATUS.PENDING_ASSIGNMENT] } }),
      Lead.countDocuments({ userId, status: LEAD_STATUS.UNDER_VERIFICATION }),
      Lead.countDocuments({ userId, status: LEAD_STATUS.APPROVED }),
      Lead.countDocuments({ userId, status: LEAD_STATUS.REJECTED }),
      Lead.find({ userId })
        .select('-internalNotes')
        .populate('projectId', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      Wallet.findOne({ userId }),
      WalletTransaction.find({ userId }).sort({ createdAt: -1 }).limit(5),
      Project.find({ status: 'Active' })
        .populate('categoryId', 'name')
        .select('name projectCode categoryId subcategoryId eligibilityConditions status')
        .limit(6),
    ]);

    const enrichedProjects = await Promise.all(
      activeProjects.map(async (p) => {
        const effectiveReward = await resolveEffectiveRewardForProject(p);
        return { ...p.toObject(), effectiveReward };
      })
    );

    const currentUser = await User.findById(userId).select('ownReferralCode');

    return ApiResponse.ok(res, {
      referralCode: currentUser?.ownReferralCode || null,
      leads: {
        total: totalLeads,
        pending: pendingLeads,
        underVerification,
        approved: approvedLeads,
        rejected: rejectedLeads,
      },
      wallet: wallet || {
        totalEarned: 0,
        pendingRewards: 0,
        availableBalance: 0,
        reservedWithdrawal: 0,
        totalWithdrawn: 0,
        currency: 'INR',
      },
      recentLeads,
      recentTransactions,
      activeProjects: enrichedProjects,
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/profile', async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash -refreshTokens -otpCodeHash');
    return ApiResponse.ok(res, user);
  } catch (error) {
    return next(error);
  }
});

router.patch('/profile', validateRequest(profileUpdateSchema), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).select('-passwordHash -refreshTokens -otpCodeHash');

    emitPlatformEvent(
      'user:profile-updated',
      { userId: req.user.id },
      { roles: [ROLES.SUPER_ADMIN], userIds: [req.user.id] }
    );

    return ApiResponse.ok(res, user, 'Profile updated successfully');
  } catch (error) {
    return next(error);
  }
});

router.get('/bank-details/status', async (req, res, next) => {
  try {
    const status = await getUserBankStatus(req.user.id);
    return ApiResponse.ok(res, status);
  } catch (error) {
    return next(error);
  }
});

router.put('/bank-details', validateRequest(bankDetailsSchema), async (req, res, next) => {
  try {
    const result = await submitBankVerificationRequest(req.user.id, req.body, req);
    return ApiResponse.ok(
      res,
      result,
      'Your bank details have been submitted successfully and are currently under review. You will be able to use these details for withdrawals after Manager verification.'
    );
  } catch (error) {
    return next(error);
  }
});

export default router;
