import { RewardConfiguration } from '../model/RewardConfiguration.model.js';
import { RewardConfigurationVersion } from '../model/RewardConfigurationVersion.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { REWARD_LEVELS } from '../../../constants/rewardTypes.js';
import { ApiError } from '../../../utils/ApiError.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';
import { emitPlatformEvent } from '../../../config/socket.js';

/**
 * Pure precedence selector:
 * Project-specific reward > Subcategory reward > Category default reward.
 */
export function selectRewardByPrecedence(configs = [], { projectId, subcategoryId, categoryId } = {}) {
  const now = new Date();
  const activeConfigs = configs.filter((c) => {
    if (!c.isActive) return false;
    if (c.effectiveFrom && new Date(c.effectiveFrom) > now) return false;
    if (c.effectiveTo && new Date(c.effectiveTo) < now) return false;
    return true;
  });

  const projectMatch = activeConfigs.find(
    (c) =>
      (c.level === REWARD_LEVELS.PROJECT || c.level === REWARD_LEVELS.CAMPAIGN) &&
      String(c.projectId) === String(projectId)
  );
  if (projectMatch) return projectMatch;

  if (subcategoryId) {
    const subcategoryMatch = activeConfigs.find(
      (c) =>
        c.level === REWARD_LEVELS.SUBCATEGORY &&
        String(c.subcategoryId) === String(subcategoryId)
    );
    if (subcategoryMatch) return subcategoryMatch;
  }

  if (categoryId) {
    const categoryMatch = activeConfigs.find(
      (c) =>
        c.level === REWARD_LEVELS.CATEGORY &&
        String(c.categoryId) === String(categoryId)
    );
    if (categoryMatch) return categoryMatch;
  }

  return null;
}

export async function resolveEffectiveRewardForProject(projectOrId) {
  const project =
    typeof projectOrId === 'string'
      ? await Project.findById(projectOrId)
      : projectOrId;

  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  const orConditions = [{ level: REWARD_LEVELS.PROJECT, projectId: project._id }, { level: REWARD_LEVELS.CAMPAIGN, projectId: project._id }];
  if (project.subcategoryId) {
    orConditions.push({ level: REWARD_LEVELS.SUBCATEGORY, subcategoryId: project.subcategoryId });
  }
  if (project.categoryId) {
    orConditions.push({ level: REWARD_LEVELS.CATEGORY, categoryId: project.categoryId });
  }

  const candidates = await RewardConfiguration.find({
    isActive: true,
    $or: orConditions,
  }).sort({ updatedAt: -1 });

  const matched = selectRewardByPrecedence(candidates, {
    projectId: project._id,
    subcategoryId: project.subcategoryId,
    categoryId: project.categoryId,
  });

  if (!matched) return null;

  return {
    rewardConfigId: matched._id,
    version: matched.version,
    level: matched.level,
    rewardType: matched.rewardType,
    amount: matched.amount,
    percentage: matched.percentage,
    currency: matched.currency,
    minEligibilityNote: matched.minEligibilityNote,
    snapshotAt: new Date(),
  };
}

export async function listRewardConfigurations() {
  return RewardConfiguration.find()
    .populate('categoryId', 'name')
    .populate('subcategoryId', 'name')
    .populate('projectId', 'name projectCode')
    .sort({ updatedAt: -1 });
}

export async function listRewardHistory() {
  return RewardConfigurationVersion.find()
    .populate('categoryId', 'name')
    .populate('subcategoryId', 'name')
    .populate('projectId', 'name projectCode')
    .sort({ createdAt: -1 })
    .limit(200);
}

export async function createRewardConfiguration(data, adminId, req) {
  const reward = await RewardConfiguration.create({
    ...data,
    version: 1,
    createdBy: adminId,
  });

  await RewardConfigurationVersion.create({
    rewardConfigId: reward._id,
    version: 1,
    level: reward.level,
    categoryId: reward.categoryId,
    subcategoryId: reward.subcategoryId,
    projectId: reward.projectId,
    campaignName: reward.campaignName,
    rewardType: reward.rewardType,
    amount: reward.amount,
    percentage: reward.percentage,
    currency: reward.currency,
    effectiveFrom: reward.effectiveFrom,
    effectiveTo: reward.effectiveTo,
    minEligibilityNote: reward.minEligibilityNote,
    isActive: reward.isActive,
    changedBy: adminId,
    changeReason: data.changeReason || 'Initial configuration',
  });

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'REWARD_CONFIG_CREATED',
    targetCollection: 'rewardConfigurations',
    targetId: reward._id,
    metadata: { level: reward.level, amount: reward.amount },
    req,
  });

  emitPlatformEvent('reward:updated', { rewardId: reward._id, level: reward.level }, { broadcastAll: true });

  return reward;
}

export async function updateRewardConfiguration(id, data, adminId, req) {
  const reward = await RewardConfiguration.findById(id);
  if (!reward) throw ApiError.notFound('Reward configuration not found');

  const updatable = [
    'rewardType',
    'amount',
    'percentage',
    'effectiveFrom',
    'effectiveTo',
    'minEligibilityNote',
    'isActive',
    'campaignName',
  ];
  for (const field of updatable) {
    if (data[field] !== undefined) reward[field] = data[field];
  }
  reward.version += 1;
  await reward.save();

  await RewardConfigurationVersion.create({
    rewardConfigId: reward._id,
    version: reward.version,
    level: reward.level,
    categoryId: reward.categoryId,
    subcategoryId: reward.subcategoryId,
    projectId: reward.projectId,
    campaignName: reward.campaignName,
    rewardType: reward.rewardType,
    amount: reward.amount,
    percentage: reward.percentage,
    currency: reward.currency,
    effectiveFrom: reward.effectiveFrom,
    effectiveTo: reward.effectiveTo,
    minEligibilityNote: reward.minEligibilityNote,
    isActive: reward.isActive,
    changedBy: adminId,
    changeReason: data.changeReason || 'Configuration updated',
  });

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'REWARD_CONFIG_UPDATED',
    targetCollection: 'rewardConfigurations',
    targetId: reward._id,
    metadata: { version: reward.version, amount: reward.amount, isActive: reward.isActive },
    req,
  });

  emitPlatformEvent('reward:updated', { rewardId: reward._id, level: reward.level }, { broadcastAll: true });

  return reward;
}
