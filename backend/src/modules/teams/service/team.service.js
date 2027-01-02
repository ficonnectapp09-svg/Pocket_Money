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

async function getDescendantMap(rootUserId, maxDepth = 12) {
  const rows = await User.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(String(rootUserId)) } },
    {
      $graphLookup: {
        from: 'users',
        startWith: '$_id',
        connectFromField: '_id',
        connectToField: 'teamOwnerId',
        as: 'network',
        maxDepth: maxDepth - 1,
        depthField: 'depth',
      },
    },
    { $project: { network: { _id: 1, userId: 1, fullName: 1, status: 1, teamOwnerId: 1, teamJoinedAt: 1, createdAt: 1, depth: 1 } } },
  ]);
  const raw = rows[0]?.network || [];
  return raw.map((n) => ({
    ...n,
    level: (n.depth ?? 0) + 1,
  }));
}

async function resolveRelativeLevel(viewerId, targetUserId) {
  if (String(viewerId) === String(targetUserId)) return 0;
  const visited = new Set([String(targetUserId)]);
  let currentId = targetUserId;
  for (let level = 1; level <= 20; level += 1) {
    const doc = await User.findById(currentId).select('teamOwnerId').lean();
    if (!doc || !doc.teamOwnerId) return null;
    const parentStr = String(doc.teamOwnerId);
    if (parentStr === String(viewerId)) return level;
    if (visited.has(parentStr)) return null;
    visited.add(parentStr);
    currentId = doc.teamOwnerId;
  }
  return null;
}

async function buildBranchNodes(parentIds, baseLevel = 1) {
  if (!parentIds.length) return [];
  const children = await User.find({ teamOwnerId: { $in: parentIds } })
    .select('userId fullName status teamOwnerId teamJoinedAt createdAt')
    .sort({ teamJoinedAt: -1, createdAt: -1 })
    .lean();
  if (!children.length) return [];

  const childIds = children.map((c) => c._id);
  const counts = await User.aggregate([
    { $match: { teamOwnerId: { $in: childIds } } },
    { $group: { _id: '$teamOwnerId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  return children.map((c) => ({
    _id: c._id,
    userId: c.userId,
    fullName: c.fullName,
    status: c.status,
    teamOwnerId: c.teamOwnerId,
    joinedAt: c.teamJoinedAt || c.createdAt,
    level: baseLevel,
    directReferralCount: countMap.get(String(c._id)) || 0,
  }));
}

export async function getTeamHierarchy(viewerId, query = {}) {
  const rootUser = await User.findById(viewerId)
    .select('userId fullName status ownReferralCode createdAt')
    .lean();
  if (!rootUser) throw ApiError.notFound('User not found');

  const search = String(query.search || '').trim().toLowerCase();
  const statusFilter = query.status || 'ALL';
  const levelFilter = query.level ? Number(query.level) : null;

  const [level1, network] = await Promise.all([
    buildBranchNodes([viewerId], 1),
    getDescendantMap(viewerId),
  ]);

  // Preload level 2 children for initial tree expansion
  const level1Ids = level1.map((n) => n._id);
  const level2 = level1Ids.length ? await buildBranchNodes(level1Ids, 2) : [];

  const childCounts = new Map();
  for (const n of network) {
    const p = String(n.teamOwnerId || '');
    childCounts.set(p, (childCounts.get(p) || 0) + 1);
  }

  let flatFiltered = null;
  if (search || statusFilter !== 'ALL' || levelFilter) {
    flatFiltered = network
      .filter((n) => {
        const sOk = statusFilter === 'ALL' || n.status === statusFilter;
        const lOk = !levelFilter || n.level === levelFilter;
        const qOk =
          !search ||
          n.fullName?.toLowerCase().includes(search) ||
          n.userId?.toLowerCase().includes(search);
        return sOk && lOk && qOk;
      })
      .map((n) => ({
        _id: n._id,
        userId: n.userId,
        fullName: n.fullName,
        status: n.status,
        teamOwnerId: n.teamOwnerId,
        joinedAt: n.teamJoinedAt || n.createdAt,
        level: n.level,
        directReferralCount: childCounts.get(String(n._id)) || 0,
      }))
      .slice(0, 100);
  }

  return {
    root: {
      _id: rootUser._id,
      userId: rootUser.userId,
      fullName: rootUser.fullName,
      status: rootUser.status,
      level: 0,
      directReferralCount: level1.length,
      totalNetworkCount: network.length,
    },
    level1,
    level2,
    filteredNodes: flatFiltered,
  };
}

export async function getTeamBranch(viewerId, nodeId, { isAdmin = false } = {}) {
  let baseLevel = 1;
  if (!isAdmin && String(viewerId) !== String(nodeId)) {
    const rel = await resolveRelativeLevel(viewerId, nodeId);
    if (!rel) {
      throw ApiError.forbidden('You are not authorized to view this branch');
    }
    baseLevel = rel + 1;
  } else if (isAdmin) {
    baseLevel = 1;
  }
  return buildBranchNodes([new mongoose.Types.ObjectId(String(nodeId))], baseLevel);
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

  const [members, network, teamLeads, earnings, configs, wallet] = await Promise.all([
    User.find({ teamOwnerId: userId })
      .select('userId fullName mobile status teamJoinedAt createdAt')
      .sort({ teamJoinedAt: -1, createdAt: -1 })
      .lean(),
    getDescendantMap(userId),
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
      directMembers: members.length,
      indirectMembers: Math.max(0, network.length - members.length),
      totalNetworkMembers: network.length,
      activeMembers: members.filter((m) => m.status === 'ACTIVE').length,
      activeDirectMembers: members.filter((m) => m.status === 'ACTIVE').length,
      totalTeamLeads: teamLeads.length,
      directTeamLeads: teamLeads.length,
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

export async function getMemberDetails(teamOwnerId, memberId, { isAdmin = false } = {}) {
  const member = await User.findById(memberId)
    .select('userId fullName mobile email status teamOwnerId teamJoinedAt createdAt')
    .populate('teamOwnerId', 'userId fullName')
    .lean();
  if (!member) throw ApiError.notFound('Team member not found');

  let relativeLevel = 1;
  if (!isAdmin) {
    relativeLevel = await resolveRelativeLevel(teamOwnerId, memberId);
    if (!relativeLevel) {
      throw ApiError.forbidden('You are not authorized to view this member');
    }
  }

  const isDirectMember = isAdmin || relativeLevel === 1;

  const [leads, earnings, configs, downstream] = await Promise.all([
    Lead.find({ userId: memberId })
      .select('leadId projectId status rewardSnapshot createdAt')
      .populate('projectId', 'name projectCode')
      .sort({ createdAt: -1 })
      .lean(),
    isDirectMember
      ? TeamEarning.find({ memberId, teamOwnerId: member.teamOwnerId?._id || teamOwnerId })
          .populate('projectId', 'name projectCode')
          .sort({ createdAt: -1 })
          .lean()
      : Promise.resolve([]),
    isDirectMember
      ? TeamRewardConfig.find({ teamOwnerId: member.teamOwnerId?._id || teamOwnerId, memberId, isActive: true })
          .populate('projectId', 'name projectCode')
          .lean()
      : Promise.resolve([]),
    getDescendantMap(memberId),
  ]);

  const totalShare = earnings.reduce((s, e) => s + (e.memberShareAmount || 0), 0);
  const distributed = earnings.reduce((s, e) => s + (e.distributedAmount || 0), 0);
  const generatedRewards = earnings.reduce((s, e) => s + (e.totalReward || 0), 0);

  return {
    member: {
      _id: member._id,
      userId: member.userId,
      fullName: member.fullName,
      status: member.status,
      teamJoinedAt: member.teamJoinedAt || member.createdAt,
      createdAt: member.createdAt,
      // Only expose direct contact details to authorized direct Team Owner or Super Admin
      mobile: isDirectMember ? member.mobile : null,
      email: isDirectMember ? member.email || null : null,
      directReferrerName: member.teamOwnerId?.fullName || null,
      relativeLevel,
      isDirectMember,
      directReferralCount: downstream.filter((d) => d.level === 1).length,
      downstreamNetworkCount: downstream.length,
    },
    leadStats: {
      total: leads.length,
      approved: leads.filter((l) => l.status === LEAD_STATUS.APPROVED).length,
      pending: leads.filter((l) =>
        [LEAD_STATUS.SUBMITTED, LEAD_STATUS.UNDER_VERIFICATION, LEAD_STATUS.PENDING, LEAD_STATUS.PENDING_ASSIGNMENT].includes(l.status)
      ).length,
      rejected: leads.filter((l) => l.status === LEAD_STATUS.REJECTED).length,
      duplicate: leads.filter((l) => l.status === LEAD_STATUS.DUPLICATE).length,
      additionalInfoRequested: leads.filter((l) =>
        ['Additional Info Requested', 'Additional Information Required'].includes(l.status)
      ).length,
    },
    leads: isDirectMember ? leads.slice(0, 20) : [],
    earnings,
    configs,
    generatedRewards,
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
  const [members, ownersIds, teamLeads, earnings, configs, inconsistentReferrals] = await Promise.all([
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
    User.find({ isOtpVerified: true, referralCode: { $nin: [null, ''] }, teamOwnerId: null })
      .select('userId fullName referralCode createdAt')
      .limit(50)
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
    inconsistentReferrals,
  };
}
