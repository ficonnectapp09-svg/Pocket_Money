import { Banner } from '../model/Banner.model.js';
import { Project } from '../../projects/model/Project.model.js';
import { ApiError } from '../../../utils/ApiError.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';
import { emitPlatformEvent } from '../../../config/socket.js';

function normalizeBannerPayload(payload) {
  const clean = { ...payload };
  if (clean.projectId === '') clean.projectId = null;
  if (clean.startDate === '') clean.startDate = null;
  if (clean.endDate === '') clean.endDate = null;
  if (clean.startDate && clean.endDate && new Date(clean.endDate) < new Date(clean.startDate)) {
    throw ApiError.badRequest('End date cannot be earlier than start date');
  }
  return clean;
}

export async function listPublicBanners({ audience = 'GUEST' } = {}) {
  const now = new Date();
  const allowedAudiences =
    audience === 'AUTHENTICATED' ? ['ALL', 'AUTHENTICATED'] : ['ALL', 'GUEST'];

  const items = await Banner.find({
    status: 'Active',
    targetAudience: { $in: allowedAudiences },
    $and: [
      { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
    ],
  })
    .populate('projectId', 'name projectCode status')
    .sort({ priority: 1, createdAt: -1 })
    .select(
      'title description desktopImageUrl mobileImageUrl actionLabel actionType projectId targetUrl priority targetAudience'
    )
    .lean();

  // If banner points to a project that is not Active, keep banner only if not broken or strip inactive project link
  return items.filter(
    (b) => b.actionType !== 'PROJECT' || (b.projectId && b.projectId.status === 'Active')
  );
}

export async function listAdminBanners({ status } = {}) {
  const filter = {};
  if (status && status !== 'ALL') {
    filter.status = status;
  }
  return Banner.find(filter)
    .populate('projectId', 'name projectCode status')
    .sort({ priority: 1, createdAt: -1 })
    .lean();
}

export async function createBanner(payload, adminId, req) {
  const data = normalizeBannerPayload(payload);
  if (data.actionType === 'PROJECT') {
    if (!data.projectId) throw ApiError.badRequest('Associated project is required for PROJECT action');
    const project = await Project.findById(data.projectId);
    if (!project) throw ApiError.notFound('Associated project not found');
  }

  const banner = await Banner.create({ ...data, createdBy: adminId });
  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'BANNER_CREATED',
    module: 'BANNERS',
    targetId: banner._id,
    description: `Created banner "${banner.title}"`,
    req,
  });
  emitPlatformEvent('banner:updated', { action: 'created', bannerId: banner._id }, { broadcastAll: true });
  return banner;
}

export async function updateBanner(id, payload, adminId, req) {
  const banner = await Banner.findById(id);
  if (!banner) throw ApiError.notFound('Banner not found');

  const data = normalizeBannerPayload(payload);
  if (data.actionType === 'PROJECT' && data.projectId) {
    const project = await Project.findById(data.projectId);
    if (!project) throw ApiError.notFound('Associated project not found');
  }

  Object.assign(banner, data);
  await banner.save();

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'BANNER_UPDATED',
    module: 'BANNERS',
    targetId: banner._id,
    description: `Updated banner "${banner.title}"`,
    req,
  });
  emitPlatformEvent('banner:updated', { action: 'updated', bannerId: banner._id }, { broadcastAll: true });
  return banner;
}

export async function updateBannerStatus(id, status, adminId, req) {
  const banner = await Banner.findById(id);
  if (!banner) throw ApiError.notFound('Banner not found');

  banner.status = status;
  await banner.save();

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'BANNER_STATUS_UPDATED',
    module: 'BANNERS',
    targetId: banner._id,
    description: `Changed banner "${banner.title}" status to ${status}`,
    req,
  });
  emitPlatformEvent('banner:updated', { action: 'status', bannerId: banner._id, status }, { broadcastAll: true });
  return banner;
}

export async function reorderBanners(orders, adminId, req) {
  await Promise.all(
    orders.map(({ id, priority }) => Banner.findByIdAndUpdate(id, { priority }))
  );

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'BANNERS_REORDERED',
    module: 'BANNERS',
    description: `Reordered ${orders.length} advertisement banners`,
    req,
  });
  emitPlatformEvent('banner:updated', { action: 'reordered' }, { broadcastAll: true });
  return { updated: orders.length };
}

export async function deleteBanner(id, adminId, req) {
  const banner = await Banner.findByIdAndDelete(id);
  if (!banner) throw ApiError.notFound('Banner not found');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'BANNER_DELETED',
    module: 'BANNERS',
    targetId: id,
    description: `Deleted banner "${banner.title}"`,
    req,
  });
  emitPlatformEvent('banner:updated', { action: 'deleted', bannerId: id }, { broadcastAll: true });
  return { deleted: true };
}
