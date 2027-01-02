import crypto from 'crypto';
import mongoose from 'mongoose';
import { User } from '../../users/model/User.model.js';
import { Lead } from '../../leads/model/Lead.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { Wallet } from '../../wallet/model/Wallet.model.js';
import { WalletTransaction } from '../../transactions/model/WalletTransaction.model.js';
import { TeamRewardConfig } from '../model/TeamRewardConfig.model.js';
import { TeamEarning } from '../model/TeamEarning.model.js';
import { Notification } from '../../notifications/model/Notification.model.js';
import { TRANSACTION_TYPES } from '../../../constants/transactionTypes.js';
import { LEAD_STATUS } from '../../../constants/leadStatus.js';
import { ROLES } from '../../../constants/roles.js';
import { env } from '../../../config/env.js';
import { ApiError } from '../../../utils/ApiError.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { emitPlatformEvent } from '../../../config/socket.js';

export function buildReferralLink(ownReferralCode) {
  if (!ownReferralCode) return '';
  const base = (env.frontendUserUrl || '').replace(/\/+$/, '');
  return `${base}/register?ref=${encodeURIComponent(ownReferralCode)}`;
}

/**
 * Resolves the most specific active reward sharing rule:
 * 1) member + project, 2) member-specific, 3) project-specific, 4) team default.
 */
export async function resolveTeamSharingRule(teamOwnerId, memberId = null, projectId = null) {
  if (!teamOwnerId) return { sharingType: 'PERCENTAGE', value: 0 };

  const candidates = await TeamRewardConfig.find({
    teamOwnerId,
    isActive: true,
    $or: [
      { memberId: memberId || null, projectId: projectId || null },
      { memberId: memberId || null, projectId: null },
      { memberId: null, projectId: projectId || null },
      { memberId: null, projectId: null },
    ],
  }).lean();

  const pick = (m, p) =>
    candidates.find(
      (c) =>
        String(c.memberId || '') === String(m || '') &&
        String(c.projectId || '') === String(p || '')
    );

  const matched =
    (memberId && projectId && pick(memberId, projectId)) ||
    (memberId && pick(memberId, null)) ||
    (projectId && pick(null, projectId)) ||
    pick(null, null);

  return matched
    ? { sharingType: matched.sharingType, value: matched.value }
    : { sharingType: 'PERCENTAGE', value: 50 };
}

export function computeMemberShareAmount(totalReward, sharingRule) {
  const safeTotal = Math.max(0, Number(totalReward) || 0);
  if (!sharingRule || safeTotal === 0) return 0;
  let share = 0;
  if (sharingRule.sharingType === 'FIXED') {
    share = Math.min(safeTotal, Math.max(0, Number(sharingRule.value) || 0));
  } else {
    const pct = Math.min(100, Math.max(0, Number(sharingRule.value) || 0));
    share = Math.round((safeTotal * pct) / 100);
  }
  return Math.min(safeTotal, Math.max(0, share));
}

export async function getMyTeamOverview(userId, query = {}) {
  const user = await User.findById(userId)
    .populate('teamOwnerId', 'fullName userId ownReferralCode')
    .lean();
  if (!user) throw ApiError.notFound('User not found');

  // Ensure user has a secure ownReferralCode
  if (!user.ownReferralCode) {
    const newCode = `PM${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    await User.findByIdAndUpdate(userId, { $set: { ownReferralCode: newCode } });
    user.ownReferralCode = newCode;
  }

  const search = String(query.search || '').trim().toLowerCase();
  const statusFilter = query.status || 'ALL';
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));

  const [members, teamLeads, earnings, configs, wallet] = await Promise.all([
    User.find({ teamOwnerId: userId })
      .select('userId fullName mobile status teamJoinedAt createdAt')
      .sort({ teamJoinedAt: -1, createdAt: -1 })
      .lean(),
    Lead.find({ teamOwnerId: userId })
      .select('leadId userId projectId status rewardSnapshot rewardCredited createdAt')
      .populate('projectId', 'name projectCode')
      .sort({ createdAt: -1 })
      .lean(),
    TeamEarning.find({ teamOwnerId: userId })
      .populate('memberId', 'fullName userId')
      .populate('projectId', 'name projectCode')
      .sort({ createdAt: -1 })
      .lean(),
    TeamRewardConfig.find({ teamOwnerId: userId, isActive: true })
      .populate('projectId', 'name projectCode')
      .populate('memberId', 'fullName userId')
      .sort({ updatedAt: -1 })
      .lean(),
    Wallet.findOne({ userId }).lean(),
  ]);

  const enrichedMembers = members.map((m) => {
    const mLeads = teamLeads.filter((l) => String(l.userId) === String(m._id));
    const mEarnings = earnings.filter((e) => String(e.memberId?._id || e.memberId) === String(m._id));
    const generated = mEarnings.reduce((s, e) => s + (e.totalReward || 0), 0);
    const shared = mEarnings.reduce((s, e) => s + (e.distributedAmount || 0), 0);
    const payable = mEarnings.reduce(
      (s, e) => s + Math.max(0, (e.memberShareAmount || 0) - (e.distributedAmount || 0)),
      0
    );
    return {
      ...m,
      totalLeads: mLeads.length,
      approvedLeads: mLeads.filter((l) => l.status === LEAD_STATUS.APPROVED).length,
      pendingLeads: mLeads.filter((l) =>
        [LEAD_STATUS.SUBMITTED, LEAD_STATUS.UNDER_VERIFICATION, LEAD_STATUS.ADDITIONAL_INFO_REQUIRED].includes(l.status)
      ).length,
      generatedRewards: generated,
      sharedRewards: shared,
      outstandingRewards: payable,
    };
  });

  const filteredMembers = enrichedMembers.filter((m) => {
    const sOk = statusFilter === 'ALL' || m.status === statusFilter;
    const qOk =
      !search ||
      m.fullName?.toLowerCase().includes(search) ||
      m.userId?.toLowerCase().includes(search);
    return sOk && qOk;
  });

  const totalMembersCount = filteredMembers.length;
  const paginatedMembers = filteredMembers.slice((page - 1) * limit, page * limit);

  const totalTeamEarnings = earnings.reduce((s, e) => s + (e.totalReward || 0), 0);
  const rewardsShared = earnings.reduce((s, e) => s + (e.distributedAmount || 0), 0);
  const pendingDistribution = earnings.reduce(
    (s, e) => s + Math.max(0, (e.memberShareAmount || 0) - (e.distributedAmount || 0)),
    0
  );
  const retainedTeamEarnings = earnings.reduce((s, e) => s + (e.ownerRetainedAmount || 0), 0);

  // If this user is also a member under a Team Owner, fetch their member summary
  let myMembership = null;
  if (user.teamOwnerId) {
    const ownerId = user.teamOwnerId._id || user.teamOwnerId;
    const [myLeads, myMemberEarnings, defaultRule] = await Promise.all([
      Lead.find({ userId, teamOwnerId: ownerId })
        .select('leadId projectId status rewardSnapshot createdAt')
        .populate('projectId', 'name')
        .sort({ createdAt: -1 })
        .lean(),
      TeamEarning.find({ memberId: userId, teamOwnerId: ownerId })
        .populate('projectId', 'name')
        .sort({ createdAt: -1 })
        .lean(),
      resolveTeamSharingRule(ownerId, userId, null),
    ]);

    const earnedShare = myMemberEarnings.reduce((s, e) => s + (e.memberShareAmount || 0), 0);
    const receivedShare = myMemberEarnings.reduce((s, e) => s + (e.distributedAmount || 0), 0);
    myMembership = {
      teamOwnerName: user.teamOwnerId.fullName,
      teamOwnerId: user.teamOwnerId.userId,
      joinedAt: user.teamJoinedAt || user.createdAt,
      sharingArrangement: defaultRule,
      ownSubmittedLeads: myLeads.length,
      ownApprovedLeads: myLeads.filter((l) => l.status === LEAD_STATUS.APPROVED).length,
      earnedRewardShare: earnedShare,
      receivedRewardShare: receivedShare,
      pendingRewardShare: Math.max(0, earnedShare - receivedShare),
      history: myMemberEarnings,
    };
  }

  return {
    referralCode: user.ownReferralCode,
    referralLink: buildReferralLink(user.ownReferralCode),
    overview: {
      totalMembers: members.length,
      activeMembers: members.filter((m) => m.status === 'ACTIVE').length,
      totalTeamLeads: teamLeads.length,
      pendingLeads: teamLeads.filter((l) =>
        [LEAD_STATUS.SUBMITTED, LEAD_STATUS.UNDER_VERIFICATION, LEAD_STATUS.ADDITIONAL_INFO_REQUIRED].includes(l.status)
      ).length,
      approvedLeads: teamLeads.filter((l) => l.status === LEAD_STATUS.APPROVED).length,
      rejectedLeads: teamLeads.filter((l) => l.status === LEAD_STATUS.REJECTED).length,
      totalTeamEarnings,
      rewardsShared,
      pendingRewardDistribution: pendingDistribution,
      retainedTeamEarnings,
      availableBalance: wallet?.availableBalance ?? 0,
      reservedTeamLiability: wallet?.reservedTeamLiability ?? 0,
    },
    members: paginatedMembers,
    membersMeta: { total: totalMembersCount, page, limit },
    earnings,
    rewardConfigs: configs,
    myMembership,
  };
}

export async function getMemberDetails(teamOwnerId, memberId) {
  const member = await User.findOne({ _id: memberId, teamOwnerId })
    .select('userId fullName status teamJoinedAt createdAt')
    .lean();
  if (!member) throw ApiError.notFound('Team member not found');

  const [leads, earnings, configs] = await Promise.all([
    Lead.find({ userId: memberId, teamOwnerId })
      .select('leadId projectId status rewardSnapshot createdAt')
      .populate('projectId', 'name projectCode')
      .sort({ createdAt: -1 })
      .lean(),
    TeamEarning.find({ memberId, teamOwnerId })
      .populate('projectId', 'name projectCode')
      .sort({ createdAt: -1 })
      .lean(),
    TeamRewardConfig.find({ teamOwnerId, memberId, isActive: true })
      .populate('projectId', 'name projectCode')
      .lean(),
  ]);

  const totalShare = earnings.reduce((s, e) => s + (e.memberShareAmount || 0), 0);
  const distributed = earnings.reduce((s, e) => s + (e.distributedAmount || 0), 0);

  return {
    member,
    leadStats: {
      total: leads.length,
      approved: leads.filter((l) => l.status === LEAD_STATUS.APPROVED).length,
      pending: leads.filter((l) =>
        [LEAD_STATUS.SUBMITTED, LEAD_STATUS.UNDER_VERIFICATION, LEAD_STATUS.ADDITIONAL_INFO_REQUIRED].includes(l.status)
      ).length,
      rejected: leads.filter((l) => l.status === LEAD_STATUS.REJECTED).length,
    },
    leads: leads.slice(0, 20),
    earnings,
    configs,
    pendingAgreedRewards: Math.max(0, totalShare - distributed),
    distributedRewards: distributed,
  };
}

export async function upsertRewardConfig(teamOwnerId, payload, req) {
  const projectId = payload.projectId || null;
  const memberId = payload.memberId || null;

  if (payload.sharingType === 'PERCENTAGE' && payload.value > 100) {
    throw ApiError.badRequest('Percentage share cannot exceed 100%');
  }

  if (projectId) {
    const project = await Project.findById(projectId).lean();
    if (!project) throw ApiError.notFound('Project not found');
  }

  if (memberId) {
    const member = await User.findOne({ _id: memberId, teamOwnerId }).lean();
    if (!member) throw ApiError.notFound('Team member not found in your team');
  }

  let config = await TeamRewardConfig.findOne({
    teamOwnerId,
    projectId,
    memberId,
    isActive: true,
  });

  if (config) {
    config.history.push({
      sharingType: config.sharingType,
      value: config.value,
      note: payload.note || 'Updated sharing rule',
    });
    config.sharingType = payload.sharingType;
    config.value = payload.value;
    await config.save();
  } else {
    config = await TeamRewardConfig.create({
      teamOwnerId,
      projectId,
      memberId,
      sharingType: payload.sharingType,
      value: payload.value,
      history: [{ sharingType: payload.sharingType, value: payload.value, note: payload.note || 'Initial rule' }],
    });
  }

  await recordAuditLog({
    actorId: teamOwnerId,
    actorRole: ROLES.USER,
    action: 'TEAM_REWARD_CONFIG_UPDATED',
    targetCollection: 'teamRewardConfigs',
    targetId: config._id,
    req,
  });

  return config;
}

export async function distributeTeamReward(teamOwnerId, { teamEarningId, amount, idempotencyKey, note }, req) {
  const earning = await TeamEarning.findOne({ _id: teamEarningId, teamOwnerId });
  if (!earning) throw ApiError.notFound('Team earning record not found');

  const remaining = Math.max(0, earning.memberShareAmount - earning.distributedAmount);
  if (remaining <= 0 || earning.status === 'DISTRIBUTED') {
    throw ApiError.badRequest('Agreed member reward has already been fully distributed');
  }

  const payAmount = amount ? Number(amount) : remaining;
  if (payAmount <= 0 || payAmount > remaining) {
    throw ApiError.badRequest(`Distribution amount must be between ₹1 and ₹${remaining}`);
  }

  if (idempotencyKey && earning.distributions.some((d) => d.idempotencyKey === idempotencyKey)) {
    return earning;
  }

  const txnRef = `TRD-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const runTransfer = async (session = null) => {
    const ownerWallet = await Wallet.findOneAndUpdate(
      { userId: teamOwnerId, availableBalance: { $gte: payAmount } },
      {
        $inc: {
          availableBalance: -payAmount,
          reservedTeamLiability: -Math.min(payAmount, remaining),
        },
      },
      { new: true, ...(session ? { session } : {}) }
    );
    if (!ownerWallet) {
      throw ApiError.badRequest('Insufficient Team Owner available wallet balance');
    }
    if (ownerWallet.reservedTeamLiability < 0) {
      await Wallet.findByIdAndUpdate(
        ownerWallet._id,
        { $set: { reservedTeamLiability: 0 } },
        ...(session ? [{ session }] : [])
      );
    }

    const memberWallet = await Wallet.findOneAndUpdate(
      { userId: earning.memberId },
      {
        $setOnInsert: { userId: earning.memberId, currency: 'INR' },
        $inc: { totalEarned: payAmount, availableBalance: payAmount },
      },
      { upsert: true, new: true, ...(session ? { session } : {}) }
    );

    await WalletTransaction.create(
      [
        {
          userId: teamOwnerId,
          walletId: ownerWallet._id,
          type: TRANSACTION_TYPES.TEAM_REWARD_SHARED,
          amount: payAmount,
          currency: ownerWallet.currency,
          referenceId: earning._id.toString(),
          referenceModel: 'Lead',
          description: `Shared team reward for ${earning.leadCode} (${txnRef})`,
          status: 'COMPLETED',
          authorizedBy: teamOwnerId,
          authorizedByRole: ROLES.USER,
          balanceAfter: ownerWallet.availableBalance,
          metadata: {
            leadCode: earning.leadCode,
            memberId: earning.memberId,
            teamOwnerId,
            transactionReference: txnRef,
          },
        },
        {
          userId: earning.memberId,
          walletId: memberWallet._id,
          type: TRANSACTION_TYPES.TEAM_REWARD_RECEIVED,
          amount: payAmount,
          currency: memberWallet.currency,
          referenceId: earning._id.toString(),
          referenceModel: 'Lead',
          description: `Received team reward share for ${earning.leadCode} (${txnRef})`,
          status: 'COMPLETED',
          authorizedBy: teamOwnerId,
          authorizedByRole: ROLES.USER,
          balanceAfter: memberWallet.availableBalance,
          metadata: {
            leadCode: earning.leadCode,
            memberId: earning.memberId,
            teamOwnerId,
            transactionReference: txnRef,
          },
        },
      ],
      session ? { session, ordered: true } : { ordered: true }
    );

    earning.distributedAmount += payAmount;
    earning.status =
      earning.distributedAmount >= earning.memberShareAmount
        ? 'DISTRIBUTED'
        : 'PARTIALLY_DISTRIBUTED';
    earning.distributions.push({
      amount: payAmount,
      transactionReference: txnRef,
      idempotencyKey: idempotencyKey || '',
      note: note || '',
    });
    await earning.save(session ? { session } : undefined);
  };

  // Use MongoDB atomic transaction when supported (replica set / Atlas), fallback safely if standalone
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await runTransfer(session);
    });
  } catch (err) {
    if (String(err.message || '').includes('Transaction numbers are only allowed on a replica set')) {
      await runTransfer(null);
    } else {
      throw err;
    }
  } finally {
    await session.endSession();
  }

  await Promise.all([
    Notification.create({
      recipientId: earning.memberId,
      recipientRole: ROLES.USER,
      type: 'TEAM_REWARD_RECEIVED',
      title: 'Team Reward Shared!',
      message: `₹${payAmount} has been credited to your wallet for lead ${earning.leadCode}.`,
      deepLink: '/wallet',
    }),
    recordAuditLog({
      actorId: teamOwnerId,
      actorRole: ROLES.USER,
      action: 'TEAM_REWARD_DISTRIBUTED',
      targetCollection: 'teamEarnings',
      targetId: earning._id,
      metadata: { amount: payAmount, memberId: earning.memberId, txnRef },
      req,
    }),
  ]);

  emitPlatformEvent(
    'team:reward_updated',
    { teamEarningId: earning._id, memberId: earning.memberId, teamOwnerId },
    { userIds: [teamOwnerId, earning.memberId], roles: [ROLES.SUPER_ADMIN] }
  );
  emitPlatformEvent(
    'wallet:updated',
    { userId: teamOwnerId },
    { userIds: [teamOwnerId, earning.memberId] }
  );

  return earning;
}

export async function getAdminTeamsOverview() {
  const [members, ownersIds, teamLeads, earnings, configs] = await Promise.all([
    User.find({ teamOwnerId: { $ne: null } })
      .select('userId fullName mobile status teamOwnerId teamJoinedAt')
      .populate('teamOwnerId', 'userId fullName mobile ownReferralCode')
      .sort({ teamJoinedAt: -1 })
      .lean(),
    User.distinct('teamOwnerId', { teamOwnerId: { $ne: null } }),
    Lead.find({ teamOwnerId: { $ne: null } }).select('status teamOwnerId').lean(),
    TeamEarning.find()
      .populate('teamOwnerId', 'fullName userId')
      .populate('memberId', 'fullName userId')
      .populate('projectId', 'name projectCode')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
    TeamRewardConfig.find({ isActive: true })
      .populate('teamOwnerId', 'fullName userId')
      .populate('projectId', 'name')
      .populate('memberId', 'fullName')
      .lean(),
  ]);

  const ownerUsers = await User.find({ _id: { $in: ownersIds } })
    .select('userId fullName mobile ownReferralCode status')
    .lean();

  const teams = ownerUsers.map((owner) => {
    const tMembers = members.filter((m) => String(m.teamOwnerId?._id) === String(owner._id));
    const tLeads = teamLeads.filter((l) => String(l.teamOwnerId) === String(owner._id));
    const tEarnings = earnings.filter((e) => String(e.teamOwnerId?._id) === String(owner._id));
    const totalReward = tEarnings.reduce((s, e) => s + (e.totalReward || 0), 0);
    const distributed = tEarnings.reduce((s, e) => s + (e.distributedAmount || 0), 0);
    const pendingLiability = tEarnings.reduce(
      (s, e) => s + Math.max(0, (e.memberShareAmount || 0) - (e.distributedAmount || 0)),
      0
    );

    return {
      owner,
      memberCount: tMembers.length,
      members: tMembers,
      totalLeads: tLeads.length,
      approvedLeads: tLeads.filter((l) => l.status === LEAD_STATUS.APPROVED).length,
      totalReward,
      distributed,
      pendingLiability,
    };
  });

  return {
    summary: {
      totalTeams: teams.length,
      totalTeamOwners: ownerUsers.length,
      totalTeamMembers: members.length,
      teamGeneratedLeads: teamLeads.length,
      approvedTeamLeads: teamLeads.filter((l) => l.status === LEAD_STATUS.APPROVED).length,
      totalTeamRewards: earnings.reduce((s, e) => s + (e.totalReward || 0), 0),
      totalDistributedRewards: earnings.reduce((s, e) => s + (e.distributedAmount || 0), 0),
      pendingMemberLiabilities: earnings.reduce(
        (s, e) => s + Math.max(0, (e.memberShareAmount || 0) - (e.distributedAmount || 0)),
        0
      ),
    },
    teams,
    earnings,
    configs,
  };
}
