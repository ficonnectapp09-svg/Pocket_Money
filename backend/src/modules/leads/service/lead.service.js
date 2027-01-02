import { Lead } from '../model/Lead.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { User } from '../../users/model/User.model.js';
import { Manager } from '../../manager/model/Manager.model.js';
import { Admin } from '../../admins/model/Admin.model.js';
import { Notification } from '../../notifications/model/Notification.model.js';
import { resolveEffectiveRewardForProject } from '../../rewards/service/reward.service.js';
import { computeMemberShareAmount, resolveTeamSharingRule } from '../../teams/service/team.service.js';
import { LEAD_STATUS } from '../../../constants/leadStatus.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { emitPlatformEvent } from '../../../config/socket.js';

export function normalizeCustomerMobile(mobile = '') {
  return String(mobile).replace(/\D/g, '').slice(-10);
}

/**
 * Global duplicate check across ALL referring users for the same project
 * within the project's duplicateWindowDays.
 */
export async function findGlobalDuplicateLead({ normalizedMobile, projectId, duplicateWindowDays = 90 }) {
  const query = {
    'customer.normalizedMobile': normalizedMobile,
    projectId,
    status: { $nin: [LEAD_STATUS.REJECTED, LEAD_STATUS.CANCELLED, LEAD_STATUS.DUPLICATE] },
  };

  if (duplicateWindowDays > 0) {
    const windowStart = new Date(Date.now() - duplicateWindowDays * 24 * 60 * 60 * 1000);
    query.createdAt = { $gte: windowStart };
  }

  return Lead.findOne(query).sort({ createdAt: -1 });
}

export async function submitLead(data, userId, req) {
  const project = await Project.findById(data.projectId);
  if (!project) throw ApiError.notFound('Project not found');
  if (project.status !== 'Active') {
    throw ApiError.badRequest('This project is not currently accepting new leads');
  }

  // Backend Eligibility Criteria Validation
  const criteria = project.eligibilityCriteria || {};
  const answers = { ...(data.customFieldsData || {}), ...(data.eligibilityAnswers || {}) };
  const candidateAge =
    data.customer?.age != null && data.customer.age !== '' ? Number(data.customer.age) : null;

  if (criteria.minAge != null && candidateAge != null && candidateAge < criteria.minAge) {
    throw ApiError.badRequest(`Candidate must be at least ${criteria.minAge} years old for this project`);
  }
  if (criteria.maxAge != null && candidateAge != null && candidateAge > criteria.maxAge) {
    throw ApiError.badRequest(`Candidate age must not exceed ${criteria.maxAge} years for this project`);
  }
  if (Array.isArray(criteria.customCriteria)) {
    for (const c of criteria.customCriteria) {
      const val = answers[c.key];
      if (c.required && (val === undefined || val === null || val === '')) {
        throw ApiError.badRequest(`Eligibility criterion "${c.label}" is required`);
      }
      if (val !== undefined && val !== null && val !== '' && (c.type === 'number' || c.type === 'range')) {
        const num = Number(val);
        if (Number.isNaN(num)) {
          throw ApiError.badRequest(`"${c.label}" must be a valid number`);
        }
        if (c.minValue != null && num < c.minValue) {
          throw ApiError.badRequest(`"${c.label}" must be at least ${c.minValue}`);
        }
        if (c.maxValue != null && num > c.maxValue) {
          throw ApiError.badRequest(`"${c.label}" must not exceed ${c.maxValue}`);
        }
      }
    }
  }

  const normalizedMobile = normalizeCustomerMobile(data.customer.mobile);

  // Global duplicate check
  const existingDuplicate = await findGlobalDuplicateLead({
    normalizedMobile,
    projectId: project._id,
    duplicateWindowDays: project.duplicateWindowDays ?? 90,
  });

  // Resolve immutable reward snapshot on the backend (never trust client)
  const rewardSnapshot = await resolveEffectiveRewardForProject(project);

  // Resolve immutable Team Owner + sharing snapshot if submitting user belongs to a team
  const submittingUser = await User.findById(userId).select('fullName teamOwnerId').lean();
  let teamOwnerId = submittingUser?.teamOwnerId || null;
  let teamSharingSnapshot = null;
  if (teamOwnerId) {
    const rule = await resolveTeamSharingRule(teamOwnerId, userId, project._id);
    const totalAmount = rewardSnapshot?.amount || 0;
    teamSharingSnapshot = {
      sharingType: rule.sharingType,
      value: rule.value,
      memberShareAmount: computeMemberShareAmount(totalAmount, rule),
    };
  }

  // Check single common Manager availability
  const singleManager = await Manager.findOne({ singletonKey: 'SINGLE_COMMON_MANAGER' });
  const managerAvailable = singleManager && singleManager.status === 'ACTIVE';

  let initialStatus = managerAvailable ? LEAD_STATUS.PENDING : LEAD_STATUS.PENDING_ASSIGNMENT;
  let duplicateReason = null;
  let duplicateOfLeadId = null;

  if (existingDuplicate) {
    initialStatus = LEAD_STATUS.DUPLICATE;
    duplicateOfLeadId = existingDuplicate._id;
    duplicateReason = `Customer mobile already submitted for this project (Lead ${existingDuplicate.leadId})`;
  }

  const lead = await Lead.create({
    userId,
    teamOwnerId,
    teamSharingSnapshot,
    eligibilitySnapshot: {
      criteria,
      answers,
      candidateAge,
    },
    categoryId: project.categoryId || null,
    subcategoryId: project.subcategoryId || null,
    projectId: project._id,
    customer: {
      ...data.customer,
      normalizedMobile,
    },
    customFieldsData: data.customFieldsData || {},
    consent: {
      obtained: true,
      consentText: data.consent.consentText || 'Customer consent confirmed by referring user.',
      obtainedAt: new Date(),
    },
    rewardSnapshot,
    status: initialStatus,
    duplicateOfLeadId,
    duplicateReason,
    publicRemarks: existingDuplicate
      ? 'Automatically flagged as duplicate during submission check.'
      : managerAvailable
      ? 'Lead submitted and queued for verification.'
      : 'Lead preserved; awaiting Manager availability.',
    statusHistory: [
      {
        status: LEAD_STATUS.SUBMITTED,
        changedBy: userId,
        changedByRole: ROLES.USER,
        remarks: 'Lead submitted by user',
      },
      {
        status: initialStatus,
        changedBy: null,
        changedByRole: 'SYSTEM',
        remarks: existingDuplicate
          ? duplicateReason
          : managerAvailable
          ? 'Entered common Manager queue'
          : 'Single common Manager inactive/unavailable; preserved in Pending Assignment',
      },
    ],
  });

  if (!managerAvailable && !existingDuplicate) {
    await recordAuditLog({
      actorId: null,
      actorRole: 'SYSTEM',
      action: 'MANAGER_UNAVAILABLE_LEAD_PRESERVED',
      targetCollection: 'leads',
      targetId: lead._id,
      reason: 'Single common Manager is inactive or not yet created',
      req,
    });
  }

  await recordAuditLog({
    actorId: userId,
    actorRole: ROLES.USER,
    action: 'LEAD_SUBMITTED',
    targetCollection: 'leads',
    targetId: lead._id,
    metadata: { status: lead.status, projectId: project._id },
    req,
  });

  const safeLead = lead.toObject();
  delete safeLead.internalNotes;

  emitPlatformEvent(
    'lead:submitted',
    { leadId: lead._id, status: lead.status, userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [userId] }
  );

  return safeLead;
}

export async function getUserLeads(userId, { status, projectId, page, limit } = {}) {
  const pagination = parsePagination({ page, limit });
  const filter = { userId };
  if (status) filter.status = status;
  if (projectId) filter.projectId = projectId;

  const [items, total] = await Promise.all([
    Lead.find(filter)
      .select('-internalNotes')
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

export async function getUserLeadById(leadId, userId) {
  const lead = await Lead.findOne({ _id: leadId, userId })
    .select('-internalNotes')
    .populate('categoryId', 'name')
    .populate('subcategoryId', 'name')
    .populate('projectId', 'name projectCode');

  if (!lead) throw ApiError.notFound('Lead not found');
  return lead;
}

export async function provideAdditionalInfo(leadId, userId, { remarks, customFieldsData }, req) {
  const lead = await Lead.findOne({ _id: leadId, userId });
  if (!lead) throw ApiError.notFound('Lead not found');
  if (lead.status !== LEAD_STATUS.ADDITIONAL_INFO_REQUIRED) {
    throw ApiError.badRequest('Lead is not awaiting additional information');
  }

  if (customFieldsData) {
    lead.customFieldsData = { ...(lead.customFieldsData || {}), ...customFieldsData };
  }

  lead.status = LEAD_STATUS.PENDING;
  lead.publicRemarks = remarks;
  lead.statusHistory.push({
    status: LEAD_STATUS.PENDING,
    changedBy: userId,
    changedByRole: ROLES.USER,
    remarks: `User provided requested info: ${remarks}`,
  });

  await lead.save();

  await recordAuditLog({
    actorId: userId,
    actorRole: ROLES.USER,
    action: 'LEAD_INFO_PROVIDED',
    targetCollection: 'leads',
    targetId: lead._id,
    req,
  });

  try {
    const docs = [];
    const singleManager = await Manager.findOne({ singletonKey: 'SINGLE_COMMON_MANAGER', status: 'ACTIVE' }).select('_id');
    if (singleManager) {
      docs.push({
        recipientId: singleManager._id,
        recipientRole: ROLES.MANAGER,
        type: 'LEAD_INFO_SUBMITTED',
        title: `Additional info submitted for ${lead.leadId}`,
        message: remarks,
        relatedEntityId: lead._id,
        relatedEntityType: 'Lead',
      });
    }
    const admins = await Admin.find({ status: 'ACTIVE' }).select('_id');
    for (const admin of admins) {
      docs.push({
        recipientId: admin._id,
        recipientRole: ROLES.SUPER_ADMIN,
        type: 'LEAD_INFO_SUBMITTED',
        title: `Additional info submitted for ${lead.leadId}`,
        message: remarks,
        relatedEntityId: lead._id,
        relatedEntityType: 'Lead',
      });
    }
    if (docs.length) {
      await Notification.insertMany(docs);
      emitPlatformEvent(
        'notification:created',
        { type: 'LEAD_INFO_SUBMITTED', leadId: lead._id },
        { roles: [ROLES.MANAGER, ROLES.SUPER_ADMIN] }
      );
    }
  } catch {
    // Non-blocking notification persistence
  }

  const safe = lead.toObject();
  delete safe.internalNotes;

  emitPlatformEvent(
    'lead:updated',
    { leadId: lead._id, status: lead.status, userId },
    { roles: [ROLES.SUPER_ADMIN, ROLES.MANAGER], userIds: [userId] }
  );

  return safe;
}
