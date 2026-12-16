import { Subcategory } from '../model/Subcategory.model.js';
import { Category } from '../../categories/model/Category.model.js';
import { ApiError } from '../../../utils/ApiError.js';
import { recordAuditLog } from '../../audit-logs/service/auditLog.service.js';
import { ROLES } from '../../../constants/roles.js';
import { emitPlatformEvent } from '../../../config/socket.js';

function toSlug(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function listSubcategories({ categoryId, includeInactive = false } = {}) {
  const filter = { isArchived: false };
  if (categoryId) filter.categoryId = categoryId;
  if (!includeInactive) filter.isActive = true;
  return Subcategory.find(filter).populate('categoryId', 'name slug').sort({ sortOrder: 1, name: 1 });
}

export async function createSubcategory(data, adminId, req) {
  const parent = await Category.findById(data.categoryId);
  if (!parent) throw ApiError.notFound('Parent category not found');

  const slug = data.slug ? toSlug(data.slug) : toSlug(data.name);
  const existing = await Subcategory.findOne({ categoryId: data.categoryId, slug });
  if (existing) throw ApiError.conflict('Subcategory already exists in this category');

  const subcategory = await Subcategory.create({
    ...data,
    slug,
    createdBy: adminId,
  });

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'SUBCATEGORY_CREATED',
    targetCollection: 'subcategories',
    targetId: subcategory._id,
    req,
  });

  emitPlatformEvent('subcategory:updated', { subcategoryId: subcategory._id }, { broadcastAll: true });

  return subcategory;
}

export async function updateSubcategory(id, data, adminId, req) {
  const subcategory = await Subcategory.findById(id);
  if (!subcategory) throw ApiError.notFound('Subcategory not found');

  if (data.categoryId) {
    const parent = await Category.findById(data.categoryId);
    if (!parent) throw ApiError.notFound('Parent category not found');
    subcategory.categoryId = data.categoryId;
  }
  if (data.name) subcategory.name = data.name;
  if (data.slug) subcategory.slug = toSlug(data.slug);
  if (data.description !== undefined) subcategory.description = data.description;
  if (data.sortOrder !== undefined) subcategory.sortOrder = data.sortOrder;
  if (data.isActive !== undefined) subcategory.isActive = data.isActive;
  if (data.isArchived !== undefined) subcategory.isArchived = data.isArchived;

  await subcategory.save();

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'SUBCATEGORY_UPDATED',
    targetCollection: 'subcategories',
    targetId: subcategory._id,
    req,
  });

  emitPlatformEvent('subcategory:updated', { subcategoryId: subcategory._id }, { broadcastAll: true });

  return subcategory;
}
