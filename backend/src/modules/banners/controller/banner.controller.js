import { ApiError } from '../../../utils/ApiError.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as bannerService from '../service/banner.service.js';

export async function listPublic(req, res, next) {
  try {
    const audience = req.query.audience === 'AUTHENTICATED' ? 'AUTHENTICATED' : 'GUEST';
    const data = await bannerService.listPublicBanners({ audience });
    return ApiResponse.ok(res, data, 'Banners fetched');
  } catch (error) {
    return next(error);
  }
}

export async function listAdmin(req, res, next) {
  try {
    const data = await bannerService.listAdminBanners({ status: req.query.status });
    return ApiResponse.ok(res, data, 'Admin banners fetched');
  } catch (error) {
    return next(error);
  }
}

export async function create(req, res, next) {
  try {
    const data = await bannerService.createBanner(req.body, req.user.id, req);
    return ApiResponse.created(res, data, 'Banner created');
  } catch (error) {
    return next(error);
  }
}

export async function update(req, res, next) {
  try {
    const data = await bannerService.updateBanner(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, data, 'Banner updated');
  } catch (error) {
    return next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const data = await bannerService.updateBannerStatus(req.params.id, req.body.status, req.user.id, req);
    return ApiResponse.ok(res, data, 'Banner status updated');
  } catch (error) {
    return next(error);
  }
}

export async function reorder(req, res, next) {
  try {
    const data = await bannerService.reorderBanners(req.body.orders, req.user.id, req);
    return ApiResponse.ok(res, data, 'Banners reordered');
  } catch (error) {
    return next(error);
  }
}

export async function remove(req, res, next) {
  try {
    const data = await bannerService.deleteBanner(req.params.id, req.user.id, req);
    return ApiResponse.ok(res, data, 'Banner deleted');
  } catch (error) {
    return next(error);
  }
}

export async function uploadImage(req, res, next) {
  try {
    if (!req.file) {
      throw ApiError.badRequest('Banner image file is required');
    }
    const relativePath = `/uploads/${req.file.filename}`;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return ApiResponse.created(
      res,
      {
        filename: req.file.filename,
        path: relativePath,
        url: `${baseUrl}${relativePath}`,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
      'Banner image uploaded'
    );
  } catch (error) {
    return next(error);
  }
}
