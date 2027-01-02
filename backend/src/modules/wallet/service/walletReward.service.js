import { LEAD_STATUS } from '../../../constants/leadStatus.js';
import { TRANSACTION_TYPES } from '../../../constants/transactionTypes.js';
import { Lead } from '../../leads/model/Lead.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { Wallet } from '../model/Wallet.model.js';
import { WalletTransaction } from '../../transactions/model/WalletTransaction.model.js';
import { TeamEarning } from '../../teams/model/TeamEarning.model.js';
import { Notification } from '../../notifications/model/Notification.model.js';
import { computeMemberShareAmount } from '../../teams/service/team.service.js';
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
  const isTeamLead = Boolean(lockedLead.teamOwnerId);
  const creditTargetUserId = isTeamLead ? lockedLead.teamOwnerId : lockedLead.userId;
  const txnType = isTeamLead
    ? TRANSACTION_TYPES.TEAM_LEAD_REWARD
    : TRANSACTION_TYPES.PERSONAL_LEAD_REWARD;

  let memberShareAmount = 0;
  if (isTeamLead) {
    const rule = lockedLead.teamSharingSnapshot || { sharingType: 'PERCENTAGE', value: 50 };
    memberShareAmount =
      typeof lockedLead.teamSharingSnapshot?.memberShareAmount === 'number' &&
      lockedLead.teamSharingSnapshot.memberShareAmount > 0
        ? Math.min(rewardAmount, lockedLead.teamSharingSnapshot.memberShareAmount)
        : computeMemberShareAmount(rewardAmount, rule);
  }

  const wallet = await Wallet.findOneAndUpdate(
    { userId: creditTargetUserId },
    {
      $setOnInsert: { userId: creditTargetUserId, currency: lockedLead.rewardSnapshot.currency || 'INR' },
      $inc: {
        totalEarned: rewardAmount,
        availableBalance: rewardAmount,
        ...(isTeamLead && memberShareAmount > 0 ? { reservedTeamLiability: memberShareAmount } : {}),
      },
    },
    { upsert: true, new: true }
  );

  const txn = await WalletTransaction.create({
    userId: creditTargetUserId,
    walletId: wallet._id,
    type: txnType,
    amount: rewardAmount,
    currency: wallet.currency,
    referenceId: lockedLead._id.toString(),
    referenceModel: 'Lead',
    description: isTeamLead
      ? `Team lead reward credited for ${lockedLead.leadId}`
      : `Reward credited for approved lead ${lockedLead.leadId}`,
    status: 'COMPLETED',
    authorizedBy: managerId,
    authorizedByRole: ROLES.MANAGER,
    balanceAfter: wallet.availableBalance,
    metadata: {
      leadId: lockedLead.leadId,
      projectId: lockedLead.projectId,
      submittingMemberId: lockedLead.userId,
      teamOwnerId: lockedLead.teamOwnerId || null,
      memberShareAmount,
      rewardSnapshotVersion: lockedLead.rewardSnapshot.version,
    },
  });

  if (isTeamLead) {
    await TeamEarning.create({
      leadObjectId: lockedLead._id,
      leadCode: lockedLead.leadId,
      projectId: lockedLead.projectId,
      teamOwnerId: lockedLead.teamOwnerId,
      memberId: lockedLead.userId,
      totalReward: rewardAmount,
      memberShareAmount,
      ownerRetainedAmount: Math.max(0, rewardAmount - memberShareAmount),
      sharingSnapshot: {
        sharingType: lockedLead.teamSharingSnapshot?.sharingType || 'PERCENTAGE',
        value: lockedLead.teamSharingSnapshot?.value ?? 50,
      },
      status: memberShareAmount === 0 ? 'DISTRIBUTED' : 'PENDING_DISTRIBUTION',
    });

    await Promise.all([
      Notification.create({
        recipientId: lockedLead.teamOwnerId,
        recipientRole: ROLES.USER,
        type: 'TEAM_REWARD_CREDITED',
        title: 'Team Lead Approved & Credited',
        message: `₹${rewardAmount} credited for ${lockedLead.leadId} (Member share payable: ₹${memberShareAmount}).`,
        deepLink: '/my-teams',
      }),
      Notification.create({
        recipientId: lockedLead.userId,
        recipientRole: ROLES.USER,
        type: 'MEMBER_REWARD_PAYABLE',
        title: 'Lead Approved — Reward Share Recorded',
        message: `Your lead ${lockedLead.leadId} was approved! Agreed share ₹${memberShareAmount} is pending distribution from your Team Owner.`,
        deepLink: '/my-teams',
      }),
    ]);

    emitPlatformEvent(
      'team:reward_updated',
      { leadId: lockedLead.leadId, teamOwnerId: lockedLead.teamOwnerId, memberId: lockedLead.userId },
      { userIds: [lockedLead.teamOwnerId, lockedLead.userId], roles: [ROLES.SUPER_ADMIN] }
    );
  }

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
