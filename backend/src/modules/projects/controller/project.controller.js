import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as projectService from '../service/project.service.js';
import { persistImageAsset } from '../../media/routes/media.routes.js';

export async function listPublic(req, res, next) {
  try {
    const result = await projectService.listProjects({
      categoryId: req.query.categoryId,
      subcategoryId: req.query.subcategoryId,
      search: req.query.search,
      page: req.query.page,
      limit: req.query.limit,
      isAdmin: false,
    });
    return ApiResponse.ok(res, result.items, 'Projects fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const result = await projectService.listProjects({
      categoryId: req.query.categoryId,
      subcategoryId: req.query.subcategoryId,
      status: req.query.status,
      search: req.query.search,
      page: req.query.page,
      limit: req.query.limit,
      isAdmin: true,
    });
    return ApiResponse.ok(res, result.items, 'Projects fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const isAdmin = req.user?.role === 'SUPER_ADMIN';
    const data = await projectService.getProjectById(req.params.id, { isAdmin });
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function create(req, res, next) {
  try {
    const data = await projectService.createProject(req.body, req.user.id, req);
    return ApiResponse.created(res, data, 'Project created');
  } catch (error) {
    return next(error);
  }
}

export async function update(req, res, next) {
  try {
    const data = await projectService.updateProject(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, data, 'Project updated');
  } catch (error) {
    return next(error);
  }
}

export async function uploadLogo(req, res, next) {
  try {
    const data = await persistImageAsset(req.file, req.user?.id, req);
    return ApiResponse.created(res, data, 'Project logo uploaded');
  } catch (error) {
    return next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const data = await projectService.updateProjectStatus(req.params.id, req.body.status, req.user.id, req);
    return ApiResponse.ok(res, data, 'Project status updated');
  } catch (error) {
    return next(error);
  }
}
