import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as subcategoryService from '../service/subcategory.service.js';

export async function listPublic(req, res, next) {
  try {
    const data = await subcategoryService.listSubcategories({
      categoryId: req.query.categoryId,
      includeInactive: req.query.includeInactive === 'true',
    });
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function create(req, res, next) {
  try {
    const data = await subcategoryService.createSubcategory(req.body, req.user.id, req);
    return ApiResponse.created(res, data, 'Subcategory created');
  } catch (error) {
    return next(error);
  }
}

export async function update(req, res, next) {
  try {
    const data = await subcategoryService.updateSubcategory(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, data, 'Subcategory updated');
  } catch (error) {
    return next(error);
  }
}
