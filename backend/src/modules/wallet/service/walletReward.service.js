import { LEAD_STATUS } from '../../../constants/leadStatus.js';
import { TRANSACTION_TYPES } from '../../../constants/transactionTypes.js';
import { Lead } from '../../leads/model/Lead.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { Wallet } from '../model/Wallet.model.js';
import { WalletTransaction } from '../../transactions/model/WalletTransaction.model.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiError } from '../../../utils/ApiError.js';
import { emitPlatformEvent } from '../../../config/socket.js';
import { logger } from '../../../utils/logger.js';

/**
 * Pure backend eligibility check before crediting any reward.
 * Manager approval alone never bypasses these checks.
 */
export function validateLeadEligibilityForReward(lead, project) {
  const errors = [];

  if (!lead) errors.push('Lead not found');
  if (lead?.status !== LEAD_STATUS.APPROVED) errors.push('Lead must be in Approved status');
  if (lead?.rewardCredited) errors.push('Reward has already been credited for this lead');
  if (lead?.duplicateOfLeadId) errors.push('Duplicate leads are not eligible for rewards');
  if (!lead?.consent?.obtained) errors.push('Customer consent is required');
  if (!lead?.rewardSnapshot || typeof lead.rewardSnapshot.amount !== 'number' || lead.rewardSnapshot.amount <= 0) {
    errors.push('Valid reward snapshot is required');
  }
  if (!project || !['Active', 'Paused', 'Completed'].includes(project.status)) {
    errors.push('Project is not eligible for reward payout');
  }

  return {
    eligible: errors.length === 0,
    errors,
  };
}

export async function creditRewardForApprovedLead(leadId, managerId, req) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw ApiError.notFound('Lead not found');

  const project = await Project.findById(lead.projectId);
  const { eligible, errors } = validateLeadEligibilityForReward(lead, project);
  if (!eligible) {
    logger.warn('Lead ineligible for reward credit', { leadId: lead.leadId, errors });
    return { credited: false, reason: errors.join('; ') };
  }

  // Atomic idempotency guard: only transition rewardCredited false -> true once
  const lockedLead = await Lead.findOneAndUpdate(
    { _id: lead._id, rewardCredited: false, status: LEAD_STATUS.APPROVED },
    { $set: { rewardCredited: true, rewardCreditedAt: new Date() } },
    { new: true }
  );

  if (!lockedLead) {
    logger.warn('Duplicate reward credit prevented', { leadId: lead.leadId });
    return { credited: false, reason: 'Reward already credited or lead state changed' };
  }

  const rewardAmount = lockedLead.rewardSnapshot.amount;

  const wallet = await Wallet.findOneAndUpdate(
    { userId: lockedLead.userId },
    {
      $setOnInsert: { userId: lockedLead.userId, currency: lockedLead.rewardSnapshot.currency || 'INR' },
      $inc: { totalEarned: rewardAmount, availableBalance: rewardAmount },
    },
    { upsert: true, new: true }
  );

  const txn = await WalletTransaction.create({
    userId: lockedLead.userId,
    walletId: wallet._id,
    type: TRANSACTION_TYPES.REWARD_CREDIT,
    amount: rewardAmount,
    currency: wallet.currency,
    referenceId: lockedLead._id.toString(),
    referenceModel: 'Lead',
    description: `Reward credited for approved lead ${lockedLead.leadId}`,
    status: 'COMPLETED',
    authorizedBy: managerId,
    authorizedByRole: ROLES.MANAGER,
    balanceAfter: wallet.availableBalance,
    metadata: {
      leadId: lockedLead.leadId,
      projectId: lockedLead.projectId,
      rewardSnapshotVersion: lockedLead.rewardSnapshot.version,
    },
  });

  await recordAuditLog({
    actorId: managerId,
    actorRole: 'SYSTEM',
    action: 'REWARD_CREDITED',
    targetCollection: 'walletTransactions',
    targetId: txn._id,
    metadata: { leadId: lockedLead.leadId, amount: rewardAmount, userId: lockedLead.userId },
    req,
  });

  logger.info('Reward credited to referring user wallet', {
    leadId: lockedLead.leadId,
    userId: String(lockedLead.userId),
    amount: rewardAmount,
    transactionId: txn.transactionId,
  });

  emitPlatformEvent(
    'reward:credited',
    { userId: lockedLead.userId, amount: rewardAmount, transactionId: txn.transactionId },
    { roles: [ROLES.SUPER_ADMIN], userIds: [lockedLead.userId] }
  );
  emitPlatformEvent(
    'wallet:updated',
    { userId: lockedLead.userId, availableBalance: wallet.availableBalance },
    { roles: [ROLES.SUPER_ADMIN], userIds: [lockedLead.userId] }
  );

  return { credited: true, amount: rewardAmount, transactionId: txn.transactionId };
}
