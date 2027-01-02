import bcrypt from 'bcryptjs';
import { Manager } from '../model/Manager.model.js';
import { ApiError } from '../../../utils/ApiError.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';

/**
 * Enforces the non-negotiable business rule:
 * Only ONE common Manager account can exist on the platform.
 */
export async function getSingleManager() {
  return Manager.findOne({ singletonKey: 'SINGLE_COMMON_MANAGER' }).select('-passwordHash -refreshTokens');
}

export async function createSingleManager(data, adminId, req) {
  const existingCount = await Manager.countDocuments();
  if (existingCount > 0) {
    throw ApiError.conflict(
      'A common Manager account already exists. Pocket Money allows exactly one Manager across all categories and projects.'
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const manager = await Manager.create({
    singletonKey: 'SINGLE_COMMON_MANAGER',
    fullName: data.fullName,
    email: data.email.toLowerCase(),
    mobile: data.mobile,
    passwordHash,
    status: 'ACTIVE',
    createdBy: adminId,
  });

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'SINGLE_MANAGER_CREATED',
    targetCollection: 'manager',
    targetId: manager._id,
    req,
  });

  const sanitized = manager.toObject();
  delete sanitized.passwordHash;
  delete sanitized.refreshTokens;
  return sanitized;
}

export async function updateSingleManager(id, data, adminId, req) {
  const manager = await Manager.findById(id);
  if (!manager) throw ApiError.notFound('Manager account not found');

  if (data.fullName) manager.fullName = data.fullName;
  if (data.email) manager.email = data.email.toLowerCase();
  if (data.mobile) manager.mobile = data.mobile;
  if (data.password && String(data.password).trim().length >= 8) {
    manager.passwordHash = await bcrypt.hash(String(data.password).trim(), 12);
    manager.refreshTokens = [];
  }
  await manager.save();

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'SINGLE_MANAGER_UPDATED',
    targetCollection: 'manager',
    targetId: manager._id,
    req,
  });

  return getSingleManager();
}

export async function updateSingleManagerStatus(id, status, adminId, req) {
  const manager = await Manager.findByIdAndUpdate(
    id,
    { status, ...(status === 'INACTIVE' ? { refreshTokens: [] } : {}) },
    { new: true }
  ).select('-passwordHash -refreshTokens');

  if (!manager) throw ApiError.notFound('Manager account not found');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: status === 'ACTIVE' ? 'SINGLE_MANAGER_ACTIVATED' : 'SINGLE_MANAGER_DEACTIVATED',
    targetCollection: 'manager',
    targetId: manager._id,
    req,
  });

  return manager;
}

export async function resetSingleManagerPassword(id, newPassword, adminId, req) {
  const manager = await Manager.findById(id);
  if (!manager) throw ApiError.notFound('Manager account not found');

  manager.passwordHash = await bcrypt.hash(newPassword, 12);
  manager.refreshTokens = [];
  await manager.save();

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'SINGLE_MANAGER_PASSWORD_RESET',
    targetCollection: 'manager',
    targetId: manager._id,
    req,
  });

  return { reset: true };
}
