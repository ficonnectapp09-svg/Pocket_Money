import { User } from '../model/User.model.js';
import { ApiError } from '../../../utils/ApiError.js';
import { parsePagination, buildPaginationMeta } from '../../../utils/pagination.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';

export async function listUsersForAdmin({ search, status, page, limit } = {}) {
  const pagination = parsePagination({ page, limit });
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
      { userId: { $regex: search, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select('-passwordHash -refreshTokens -otpCodeHash')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    User.countDocuments(filter),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ total, page: pagination.page, limit: pagination.limit }),
  };
}

export async function getUserByIdForAdmin(id) {
  const user = await User.findById(id).select('-passwordHash -refreshTokens -otpCodeHash');
  if (!user) throw ApiError.notFound('User not found');
  return user;
}

export async function updateUserStatusForAdmin(id, status, reason, adminId, req) {
  const user = await User.findByIdAndUpdate(
    id,
    { status, ...(status !== 'ACTIVE' ? { refreshTokens: [] } : {}) },
    { new: true }
  ).select('-passwordHash -refreshTokens -otpCodeHash');

  if (!user) throw ApiError.notFound('User not found');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: `USER_STATUS_${status}`,
    targetCollection: 'users',
    targetId: user._id,
    reason: reason || null,
    req,
  });

  return user;
}
