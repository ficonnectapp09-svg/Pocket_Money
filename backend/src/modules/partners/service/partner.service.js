import { Partner } from '../model/Partner.model.js';
import { ApiError } from '../../../utils/ApiError.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';

export async function listPartners({ status, search } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { organizationName: { $regex: search, $options: 'i' } },
      { contactPerson: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  return Partner.find(filter).sort({ createdAt: -1 });
}

export async function createPartner(data, adminId, req) {
  const partner = await Partner.create({ ...data, createdBy: adminId });
  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'PARTNER_CREATED',
    targetCollection: 'partners',
    targetId: partner._id,
    req,
  });
  return partner;
}

export async function updatePartner(id, data, adminId, req) {
  const partner = await Partner.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!partner) throw ApiError.notFound('Partner not found');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'PARTNER_UPDATED',
    targetCollection: 'partners',
    targetId: partner._id,
    req,
  });
  return partner;
}

export async function updatePartnerStatus(id, status, adminId, req) {
  const partner = await Partner.findByIdAndUpdate(id, { status }, { new: true });
  if (!partner) throw ApiError.notFound('Partner not found');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'PARTNER_STATUS_UPDATED',
    targetCollection: 'partners',
    targetId: partner._id,
    metadata: { status },
    req,
  });
  return partner;
}
