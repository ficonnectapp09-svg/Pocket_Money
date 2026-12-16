import { Category } from '../model/Category.model.js';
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

export async function listCategories({ includeInactive = false, includeArchived = false } = {}) {
  const filter = {};
  if (!includeInactive) filter.isActive = true;
  if (!includeArchived) filter.isArchived = false;
  return Category.find(filter).sort({ sortOrder: 1, name: 1 });
}

export async function createCategory(data, adminId, req) {
  const slug = data.slug ? toSlug(data.slug) : toSlug(data.name);
  const existing = await Category.findOne({ $or: [{ name: data.name.trim() }, { slug }] });
  if (existing) {
    throw ApiError.conflict('Category with this name or slug already exists');
  }

  const category = await Category.create({
    ...data,
    slug,
    createdBy: adminId,
  });

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'CATEGORY_CREATED',
    targetCollection: 'categories',
    targetId: category._id,
    req,
  });

  emitPlatformEvent('category:updated', { categoryId: category._id }, { broadcastAll: true });

  return category;
}

export async function updateCategory(id, data, adminId, req) {
  const category = await Category.findById(id);
  if (!category) throw ApiError.notFound('Category not found');

  if (data.name) category.name = data.name;
  if (data.slug) category.slug = toSlug(data.slug);
  if (data.description !== undefined) category.description = data.description;
  if (data.imageUrl !== undefined) category.imageUrl = data.imageUrl;
  if (data.icon !== undefined) category.icon = data.icon;
  if (data.sortOrder !== undefined) category.sortOrder = data.sortOrder;
  if (data.isArchived !== undefined) category.isArchived = data.isArchived;

  await category.save();

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: 'CATEGORY_UPDATED',
    targetCollection: 'categories',
    targetId: category._id,
    req,
  });

  emitPlatformEvent('category:updated', { categoryId: category._id }, { broadcastAll: true });

  return category;
}

export async function toggleCategoryStatus(id, isActive, adminId, req) {
  const category = await Category.findByIdAndUpdate(id, { isActive }, { new: true });
  if (!category) throw ApiError.notFound('Category not found');

  await recordAuditLog({
    actorId: adminId,
    actorRole: ROLES.SUPER_ADMIN,
    action: isActive ? 'CATEGORY_ACTIVATED' : 'CATEGORY_DEACTIVATED',
    targetCollection: 'categories',
    targetId: category._id,
    req,
  });

  emitPlatformEvent('category:updated', { categoryId: category._id, isActive }, { broadcastAll: true });

  return category;
}
