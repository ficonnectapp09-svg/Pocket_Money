import { Lead } from '../../leads/model/Lead.model.js';
import { LeadVerificationLog } from '../model/LeadVerificationLog.model.js';
import { User } from '../../users/model/User.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { Admin } from '../../admins/model/Admin.model.js';
import { Notification } from '../../notifications/model/Notification.model.js';
import { creditRewardForApprovedLead } from '../../wallet/service/walletReward.service.js';
import { LEAD_STATUS } from '../../../constants/leadStatus.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { emitPlatformEvent } from '../../../config/socket.js';

export async function getManagerDashboard(managerId) {
  const [
    totalLeads,
    pending,
    underVerification,
    infoRequested,
    approved,
    rejected,
    duplicate,
    totalUsers,
    activeProjects,
    leadsByProject,
    recentLeads,
    recentNotifications,
    unreadNotificationsCount,
    recentActivity,
  ] = await Promise.all([
    Lead.countDocuments(),
    Lead.countDocuments({ status: { $in: [LEAD_STATUS.SUBMITTED, LEAD_STATUS.PENDING, LEAD_STATUS.PENDING_ASSIGNMENT] } }),
    Lead.countDocuments({ status: LEAD_STATUS.UNDER_VERIFICATION }),
    Lead.countDocuments({ status: LEAD_STATUS.ADDITIONAL_INFO_REQUIRED }),
    Lead.countDocuments({ status: LEAD_STATUS.APPROVED }),
    Lead.countDocuments({ status: LEAD_STATUS.REJECTED }),
    Lead.countDocuments({ status: LEAD_STATUS.DUPLICATE }),
    User.countDocuments(),
    Project.countDocuments({ status: 'Active' }),
    Lead.aggregate([
      {
        $group: {
          _id: '$projectId',
          total: { $sum: 1 },
          pending: {
            $sum: {
              $cond: [
                { $in: ['$status', [LEAD_STATUS.SUBMITTED, LEAD_STATUS.PENDING, LEAD_STATUS.PENDING_ASSIGNMENT, LEAD_STATUS.UNDER_VERIFICATION]] },
                1,
                0,
              ],
            },
          },
          approved: { $sum: { $cond: [{ $eq: ['$status', LEAD_STATUS.APPROVED] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', LEAD_STATUS.REJECTED] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'projects', localField: '_id', foreignField: '_id', as: 'proj' } },
      { $unwind: { path: '$proj', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          projectName: { $ifNull: ['$proj.name', 'Unknown Project'] },
          projectCode: '$proj.projectCode',
          total: 1,
          pending: 1,
          approved: 1,
          rejected: 1,
        },
      },
      { $sort: { total: -1 } },
      { $limit: 10 },
    ]),
    Lead.find()
      .populate('projectId', 'name projectCode')
      .populate('userId', 'userId fullName mobile')
      .sort({ createdAt: -1 })
      .limit(5),
    Notification.find({ recipientId: managerId })
      .sort({ createdAt: -1 })
      .limit(4),
    Notification.countDocuments({ recipientId: managerId, isRead: false }),
    LeadVerificationLog.find({ managerId })
      .populate({
        path: 'leadId',
        select: 'leadId status customer.fullName customer.mobile projectId userId rewardSnapshot createdAt',
        populate: [
          { path: 'projectId', select: 'name projectCode' },
          { path: 'userId', select: 'userId fullName mobile' },
        ],
      })
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  const decided = approved + rejected + duplicate;
  const approvalRate = decided > 0 ? Number(((approved / decided) * 100).toFixed(1)) : 0;
  const rejectionRate = decided > 0 ? Number(((rejected / decided) * 100).toFixed(1)) : 0;

  return {
    totalLeads,
    newAndPending: pending,
    underVerification,
    infoRequested,
    approved,
    rejected,
    duplicate,
    totalUsers,
    activeProjects,
    leadsByProject,
    recentLeads,
    recentNotifications,
    unreadNotificationsCount,
    approvalRate,
    rejectionRate,
    recentActivity,
  };
}

export async function getCommonLeadQueue({
  categoryId,
  subcategoryId,
  projectId,
  status,
  fromDate,
  toDate,
  search,
  page,
  limit,
} = {}) {
  const pagination = parsePagination({ page, limit });
  const filter = {};

  if (categoryId) filter.categoryId = categoryId;
  if (subcategoryId) filter.subcategoryId = subcategoryId;
  if (projectId) filter.projectId = projectId;
  if (status) filter.status = status;

  if (fromDate || toDate) {
    filter.createdAt = {};
    if (fromDate) filter.createdAt.$gte = new Date(fromDate);
    if (toDate) filter.createdAt.$lte = new Date(toDate);
  }

  if (search) {
    const matchingUsers = await User.find({
      $or: [
        { fullName: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
      ],
    }).select('_id');
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [
      { leadId: { $regex: search, $options: 'i' } },
      { 'customer.fullName': { $regex: search, $options: 'i' } },
      { 'customer.mobile': { $regex: search, $options: 'i' } },
      ...(userIds.length ? [{ userId: { $in: userIds } }] : []),
    ];
  }

  const [items, total] = await Promise.all([
    Lead.find(filter)
      .populate('userId', 'userId fullName mobile email ownReferralCode createdAt')
      .populate('teamOwnerId', 'userId fullName mobile ownReferralCode')
      .populate('categoryId', 'name')
      .populate('subcategoryId', 'name')
      .populate('projectId', 'name projectCode')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Lead.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit }),
  };
}

export async function getManagerLeadDetail(leadId) {
  const lead = await Lead.findById(leadId)
    .populate('userId', 'userId fullName mobile email ownReferralCode createdAt state city')
    .populate('teamOwnerId', 'userId fullName mobile ownReferralCode')
    .populate('categoryId', 'name')
    .populate('subcategoryId', 'name')
    .populate('projectId', 'name projectCode eligibilityConditions termsAndConditions');

  if (!lead) throw ApiError.notFound('Lead not found');

  const verificationLogs = await LeadVerificationLog.find({ leadId: lead._id }).sort({ createdAt: -1 });
  return { lead, verificationLogs };
}

export async function startVerification(leadId, managerId, { internalNotes } = {}, req) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw ApiError.notFound('Lead not found');

  const allowedFrom = [
    LEAD_STATUS.SUBMITTED,
    LEAD_STATUS.PENDING,
    LEAD_STATUS.PENDING_ASSIGNMENT,
  ];
  if (!allowedFrom.includes(lead.status)) {
    throw ApiError.badRequest(`Cannot start verification from status ${lead.status}`);
  }

  const prev = lead.status;
  lead.status = LEAD_STATUS.UNDER_VERIFICATION;
  lead.verifiedBy = managerId;
  if (internalNotes) lead.internalNotes = internalNotes;
  lead.statusHistory.push({
    status: LEAD_STATUS.UNDER_VERIFICATION,
    changedBy: managerId,
    changedByRole: ROLES.MANAGER,
    remarks: 'Verification started by common Manager',
  });
  await lead.save();

  await LeadVerificationLog.create({
    leadId: lead._id,
    managerId,
    action: 'START_VERIFICATION',
    previousStatus: prev,
    newStatus: LEAD_STATUS.UNDER_VERIFICATION,
    internalNotes: internalNotes || '',
  });

  emitPlatformEvent(
    'lead:updated',
    { leadId: lead._id, status: lead.status, userId: lead.userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [lead.userId] }
  );

  return lead;
}

export async function approveLead(leadId, managerId, payload, req) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw ApiError.notFound('Lead not found');

  const allowedFrom = [
    LEAD_STATUS.PENDING,
    LEAD_STATUS.PENDING_ASSIGNMENT,
    LEAD_STATUS.UNDER_VERIFICATION,
    LEAD_STATUS.ADDITIONAL_INFO_REQUIRED,
  ];
  if (!allowedFrom.includes(lead.status)) {
    throw ApiError.badRequest(`Cannot approve lead from status ${lead.status}`);
  }

  const prev = lead.status;
  lead.status = LEAD_STATUS.APPROVED;
  lead.verifiedBy = managerId;
  lead.verifiedAt = new Date();
  lead.publicRemarks = payload.remarks;
  if (payload.internalNotes) lead.internalNotes = payload.internalNotes;
  lead.statusHistory.push({
    status: LEAD_STATUS.APPROVED,
    changedBy: managerId,
    changedByRole: ROLES.MANAGER,
    remarks: payload.remarks,
  });
  await lead.save();

  await LeadVerificationLog.create({
    leadId: lead._id,
    managerId,
    action: 'APPROVE',
    previousStatus: prev,
    newStatus: LEAD_STATUS.APPROVED,
    checklist: {
      genuineCustomer: payload.genuineCustomer,
      validContact: payload.validContact,
      customerInterest: payload.customerInterest,
      projectEligible: payload.projectEligible,
      consentConfirmed: payload.consentConfirmed,
    },
    publicRemarks: payload.remarks,
    internalNotes: payload.internalNotes || '',
  });

  await recordAuditLog({
    actorId: managerId,
    actorRole: ROLES.MANAGER,
    action: 'LEAD_APPROVED',
    targetCollection: 'leads',
    targetId: lead._id,
    req,
  });

  // Backend performs eligibility checks & credits reward exactly once
  const rewardResult = await creditRewardForApprovedLead(lead._id, managerId, req);

  emitPlatformEvent(
    'lead:approved',
    { leadId: lead._id, status: lead.status, userId: lead.userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [lead.userId] }
  );

  return { lead, rewardResult };
}

export async function rejectLead(leadId, managerId, { reason, internalNotes }, req) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw ApiError.notFound('Lead not found');
  if (lead.status === LEAD_STATUS.APPROVED) {
    throw ApiError.badRequest('Approved leads cannot be rejected by Manager');
  }

  const prev = lead.status;
  lead.status = LEAD_STATUS.REJECTED;
  lead.verifiedBy = managerId;
  lead.verifiedAt = new Date();
  lead.publicRemarks = reason;
  if (internalNotes) lead.internalNotes = internalNotes;
  lead.statusHistory.push({
    status: LEAD_STATUS.REJECTED,
    changedBy: managerId,
    changedByRole: ROLES.MANAGER,
    remarks: reason,
  });
  await lead.save();

  await LeadVerificationLog.create({
    leadId: lead._id,
    managerId,
    action: 'REJECT',
    previousStatus: prev,
    newStatus: LEAD_STATUS.REJECTED,
    reason,
    publicRemarks: reason,
    internalNotes: internalNotes || '',
  });

  await recordAuditLog({
    actorId: managerId,
    actorRole: ROLES.MANAGER,
    action: 'LEAD_REJECTED',
    targetCollection: 'leads',
    targetId: lead._id,
    reason,
    req,
  });

  emitPlatformEvent(
    'lead:rejected',
    { leadId: lead._id, status: lead.status, userId: lead.userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [lead.userId] }
  );

  return lead;
}

async function notifyUserAndAdmins({ userId, type, title, message, leadId }) {
  try {
    const docs = [];
    if (userId) {
      docs.push({
        recipientId: userId,
        recipientRole: ROLES.USER,
        type,
        title,
        message,
        relatedEntityId: leadId,
        relatedEntityType: 'Lead',
      });
    }
    const admins = await Admin.find({ status: 'ACTIVE' }).select('_id');
    for (const admin of admins) {
      docs.push({
        recipientId: admin._id,
        recipientRole: ROLES.SUPER_ADMIN,
        type,
        title,
        message,
        relatedEntityId: leadId,
        relatedEntityType: 'Lead',
      });
    }
    if (docs.length) {
      await Notification.insertMany(docs);
      emitPlatformEvent(
        'notification:created',
        { type, leadId },
        { roles: [ROLES.SUPER_ADMIN], userIds: userId ? [userId] : [] }
      );
    }
  } catch {
    // Non-blocking notification persistence
  }
}

export async function markLeadDuplicate(leadId, managerId, { duplicateReason, duplicateOfLeadId, notes }, req) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw ApiError.notFound('Lead not found');
  if (lead.status === LEAD_STATUS.APPROVED) {
    throw ApiError.badRequest('Approved leads cannot be marked duplicate by Manager');
  }

  const prev = lead.status;
  lead.status = LEAD_STATUS.DUPLICATE;
  lead.verifiedBy = managerId;
  lead.verifiedAt = new Date();
  lead.duplicateReason = duplicateReason;
  lead.duplicateOfLeadId = duplicateOfLeadId || null;
  lead.publicRemarks = duplicateReason;
  if (notes) lead.internalNotes = notes;
  lead.statusHistory.push({
    status: LEAD_STATUS.DUPLICATE,
    changedBy: managerId,
    changedByRole: ROLES.MANAGER,
    remarks: duplicateReason,
  });
  await lead.save();

  await LeadVerificationLog.create({
    leadId: lead._id,
    managerId,
    action: 'MARK_DUPLICATE',
    previousStatus: prev,
    newStatus: LEAD_STATUS.DUPLICATE,
    reason: duplicateReason,
    duplicateReferenceId: duplicateOfLeadId || null,
    publicRemarks: duplicateReason,
    internalNotes: notes || '',
  });

  await recordAuditLog({
    actorId: managerId,
    actorRole: ROLES.MANAGER,
    action: 'LEAD_MARKED_DUPLICATE',
    targetCollection: 'leads',
    targetId: lead._id,
    reason: duplicateReason,
    req,
  });

  await notifyUserAndAdmins({
    userId: lead.userId,
    type: 'LEAD_MARKED_DUPLICATE',
    title: `Lead ${lead.leadId} marked as Duplicate`,
    message: `Reason: ${duplicateReason}`,
    leadId: lead._id,
  });

  emitPlatformEvent(
    'lead:duplicate',
    { leadId: lead._id, status: lead.status, userId: lead.userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [lead.userId] }
  );

  return lead;
}

export async function requestAdditionalInfo(leadId, managerId, { message, internalNotes }, req) {
  const lead = await Lead.findById(leadId);
  if (!lead) throw ApiError.notFound('Lead not found');

  const prev = lead.status;
  lead.status = LEAD_STATUS.ADDITIONAL_INFO_REQUIRED;
  lead.verifiedBy = managerId;
  lead.publicRemarks = message;
  if (internalNotes) lead.internalNotes = internalNotes;
  lead.statusHistory.push({
    status: LEAD_STATUS.ADDITIONAL_INFO_REQUIRED,
    changedBy: managerId,
    changedByRole: ROLES.MANAGER,
    remarks: message,
  });
  await lead.save();

  await LeadVerificationLog.create({
    leadId: lead._id,
    managerId,
    action: 'REQUEST_INFO',
    previousStatus: prev,
    newStatus: LEAD_STATUS.ADDITIONAL_INFO_REQUIRED,
    publicRemarks: message,
    internalNotes: internalNotes || '',
  });

  await notifyUserAndAdmins({
    userId: lead.userId,
    type: 'LEAD_INFO_REQUESTED',
    title: `Additional info requested for ${lead.leadId}`,
    message,
    leadId: lead._id,
  });

  emitPlatformEvent(
    'lead:additional-info-requested',
    { leadId: lead._id, status: lead.status, userId: lead.userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [lead.userId] }
  );

  return lead;
}

export async function getManagerActivity(managerId, { page, limit } = {}) {
  const pagination = parsePagination({ page, limit });
  const [items, total] = await Promise.all([
    LeadVerificationLog.find({ managerId })
      .populate('managerId', 'fullName email')
      .populate({
        path: 'leadId',
        select: 'leadId status customer.fullName customer.mobile projectId userId rewardSnapshot createdAt',
        populate: [
          { path: 'projectId', select: 'name projectCode' },
          { path: 'userId', select: 'userId fullName mobile' },
        ],
      })
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    LeadVerificationLog.countDocuments({ managerId }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit }),
  };
}
