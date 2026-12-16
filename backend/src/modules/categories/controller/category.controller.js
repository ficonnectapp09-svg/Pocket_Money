import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as categoryService from '../service/category.service.js';

export async function listPublic(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const categories = await categoryService.listCategories({ includeInactive });
    return ApiResponse.ok(res, categories);
  } catch (error) {
    return next(error);
  }
}

export async function create(req, res, next) {
  try {
    const category = await categoryService.createCategory(req.body, req.user.id, req);
    return ApiResponse.created(res, category, 'Category created');
  } catch (error) {
    return next(error);
  }
}

export async function update(req, res, next) {
  try {
    const category = await categoryService.updateCategory(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, category, 'Category updated');
  } catch (error) {
    return next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const category = await categoryService.toggleCategoryStatus(
      req.params.id,
      req.body.isActive,
      req.user.id,
      req
    );
    return ApiResponse.ok(res, category, 'Category status updated');
  } catch (error) {
    return next(error);
  }
}
