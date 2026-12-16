import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as userAdminService from '../service/userAdmin.service.js';

export async function list(req, res, next) {
  try {
    const result = await userAdminService.listUsersForAdmin(req.query);
    return ApiResponse.ok(res, result.items, 'Users fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const user = await userAdminService.getUserByIdForAdmin(req.params.id);
    return ApiResponse.ok(res, user);
  } catch (error) {
    return next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const user = await userAdminService.updateUserStatusForAdmin(
      req.params.id,
      req.body.status,
      req.body.reason,
      req.user.id,
      req
    );
    return ApiResponse.ok(res, user, 'User status updated');
  } catch (error) {
    return next(error);
  }
}
