import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as managerAdminService from '../service/managerAdmin.service.js';

export async function getManager(_req, res, next) {
  try {
    const manager = await managerAdminService.getSingleManager();
    return ApiResponse.ok(res, manager);
  } catch (error) {
    return next(error);
  }
}

export async function createManager(req, res, next) {
  try {
    const manager = await managerAdminService.createSingleManager(req.body, req.user.id, req);
    return ApiResponse.created(res, manager, 'Common Manager created');
  } catch (error) {
    return next(error);
  }
}

export async function updateManager(req, res, next) {
  try {
    const manager = await managerAdminService.updateSingleManager(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, manager, 'Common Manager updated');
  } catch (error) {
    return next(error);
  }
}

export async function updateManagerStatus(req, res, next) {
  try {
    const manager = await managerAdminService.updateSingleManagerStatus(
      req.params.id,
      req.body.status,
      req.user.id,
      req
    );
    return ApiResponse.ok(res, manager, 'Manager status updated');
  } catch (error) {
    return next(error);
  }
}

export async function resetManagerPassword(req, res, next) {
  try {
    const result = await managerAdminService.resetSingleManagerPassword(
      req.params.id,
      req.body.newPassword,
      req.user.id,
      req
    );
    return ApiResponse.ok(res, result, 'Manager password reset successfully');
  } catch (error) {
    return next(error);
  }
}
