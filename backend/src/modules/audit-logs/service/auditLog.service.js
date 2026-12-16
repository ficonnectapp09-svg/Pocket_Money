import { AuditLog } from '../model/AuditLog.model.js';
import { logger } from '../../../utils/logger.js';

export async function recordAuditLog({
  actorId = null,
  actorRole = 'SYSTEM',
  action,
  targetCollection,
  targetId = null,
  reason = null,
  metadata = {},
  req = null,
}) {
  try {
    return await AuditLog.create({
      actorId,
      actorRole,
      action,
      targetCollection,
      targetId: targetId ? String(targetId) : null,
      reason,
      metadata,
      ipAddress: req?.ip || null,
      userAgent: req?.headers?.['user-agent'] || null,
    });
  } catch (error) {
    logger.error('Failed to write audit log', { action, error: error.message });
    return null;
  }
}
