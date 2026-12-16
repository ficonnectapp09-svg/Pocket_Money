import { Project } from '../model/Project.model.js';
import { CustomLeadForm } from '../../dynamic-forms/model/CustomLeadForm.model.js';
import { Category } from '../../categories/model/Category.model.js';
import { Subcategory } from '../../subcategories/model/Subcategory.model.js';
import { resolveEffectiveRewardForProject, createRewardConfiguration, updateRewardConfiguration } from '../../rewards/service/reward.service.js';
import { RewardConfiguration } from '../../rewards/model/RewardConfiguration.model.js';
import { REWARD_LEVELS } from '../../../constants/rewardTypes.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';
import { emitPlatformEvent } from '../../../config/socket.js';

export async function listProjects({ categoryId, subcategoryId, status, search, page, limit, isAdmin = false } = {}) {
  const pagination = parsePagination({ page, limit });
  const filter = {};

  if (isAdmin) {
    if (status) filter.status = status;
  } else {
    filter.status = 'Active';
  }

  if (categoryId) filter.categoryId = categoryId;
  if (subcategoryId) filter.subcategoryId = subcategoryId;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { projectCode: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const partnerSelect = isAdmin
    ? 'organizationName contactPerson email phone status'
    : 'organizationName';

  const [items, total] = await Promise.all([
    Project.find(filter)
      .populate('categoryId', 'name slug')
      .populate('subcategoryId', 'name slug')
      .populate('partnerId', partnerSelect)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Project.countDocuments(filter),
  ]);

  const enriched = await Promise.all(
    items.map(async (p) => {
      const reward = await resolveEffectiveRewardForProject(p);
      return { ...p.toObject(), effectiveReward: reward };
    })
  );

  return { items: enriched, meta: buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit }) };
}

export async function getProjectById(id, { isAdmin = false } = {}) {
  const partnerSelect = isAdmin
    ? 'organizationName contactPerson email phone address businessCategory agreementDetails commercialTerms status'
    : 'organizationName';

  const project = await Project.findById(id)
    .populate('categoryId', 'name slug')
    .populate('subcategoryId', 'name slug')
    .populate('partnerId', partnerSelect);

  if (!project) throw ApiError.notFound('Project not found');
  if (!isAdmin && project.status !== 'Active') {
    throw ApiError.notFound('Project is not currently active');
  }

  const [customForm, effectiveReward] = await Promise.all([
    CustomLeadForm.findOne({ projectId: project._id }),
    resolveEffectiveRewardForProject(project),
  ]);

  return {
    ...project.toObject(),
    customForm: customForm?.fields || [],
    effectiveReward,
  };
}

async function syncProjectRewardAmount(projectId, rewardAmount, adminId, req, reason) {
  if (rewardAmount === undefined || rewardAmount === null || rewardAmount === '') return;
  const amount = Number(rewardAmount);
  if (Number.isNaN(amount) || amount < 0) return;

  const existing = await RewardConfiguration.findOne({
    level: REWARD_LEVELS.PROJECT,
    projectId,
    isActive: true,
  }).sort({ updatedAt: -1 });

  if (existing) {
    if (existing.amount !== amount) {
      await updateRewardConfiguration(
        existing._id,
        { amount, changeReason: reason },
        adminId,
        req
      );
    }
  } else {
    await createRewardConfiguration(
      {
        level: REWARD_LEVELS.PROJECT,
        projectId,
        rewardType: 'FIXED',
        amount,
        changeReason: reason,
      },
      adminId,
      req
    );
  }
}

export async function createProject(data, adminId, req) {
  if (data.categoryId) {
    const category = await Category.findById(data.categoryId);
    if (!category) throw ApiError.notFound('Category not found');
  }

  if (data.subcategoryId) {
    const sub = await Subcategory.findById(data.subcategoryId);
    if (!sub) throw ApiError.notFound('Subcategory not found');
  }

  const existingCode = await Project.findOne({ projectCode: data.projectCode.toUpperCase() });
  if (existingCode) throw ApiError.conflict('Project code already exists');

  const { customFields, rewardAmount, ...projectData } = data;
  const project = await Project.create({
    ...projectData,
    categoryId: projectData.categoryId || null,
    subcategoryId: projectData.subcategoryId || null,
    projectCode: data.projectCode.toUpperCase(),
    createdBy: adminId,
  });

  if (Array.isArray(customFields)) {
    await CustomLeadForm.create({
      projectId: project._id,
      fields: customFields,
      updatedBy: adminId,
    });
  }

  await syncProjectRewardAmount(project._id, rewardAmount, adminId, req, 'Configured on project creation');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'PROJECT_CREATED',
    targetCollection: 'projects',
    targetId: project._id,
    req,
  });

  emitPlatformEvent('project:created', { projectId: project._id, status: project.status }, { broadcastAll: true });

  return project;
}

export async function updateProject(id, data, adminId, req) {
  const { customFields, rewardAmount, ...projectData } = data;
  if (projectData.categoryId === '') projectData.categoryId = null;
  if (projectData.subcategoryId === '') projectData.subcategoryId = null;
  const project = await Project.findByIdAndUpdate(id, projectData, {
    new: true,
    runValidators: true,
  });
  if (!project) throw ApiError.notFound('Project not found');

  if (Array.isArray(customFields)) {
    await CustomLeadForm.findOneAndUpdate(
      { projectId: project._id },
      { projectId: project._id, fields: customFields, updatedBy: adminId },
      { upsert: true, new: true, runValidators: true }
    );
  }

  await syncProjectRewardAmount(project._id, rewardAmount, adminId, req, 'Updated on project edit');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'PROJECT_UPDATED',
    targetCollection: 'projects',
    targetId: project._id,
    req,
  });

  emitPlatformEvent('project:updated', { projectId: project._id, status: project.status }, { broadcastAll: true });

  return project;
}

export async function updateProjectStatus(id, status, adminId, req) {
  const project = await Project.findByIdAndUpdate(id, { status }, { new: true });
  if (!project) throw ApiError.notFound('Project not found');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'PROJECT_STATUS_UPDATED',
    targetCollection: 'projects',
    targetId: project._id,
    metadata: { status },
    req,
  });

  const statusEventMap = {
    Active: 'project:activated',
    Paused: 'project:paused',
    Archived: 'project:archived',
  };
  emitPlatformEvent(
    statusEventMap[status] || 'project:updated',
    { projectId: project._id, status },
    { broadcastAll: true }
  );

  return project;
}
