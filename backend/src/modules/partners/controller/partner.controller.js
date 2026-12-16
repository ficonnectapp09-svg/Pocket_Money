import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as partnerService from '../service/partner.service.js';

export async function list(req, res, next) {
  try {
    const data = await partnerService.listPartners({
      status: req.query.status,
      search: req.query.search,
    });
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function create(req, res, next) {
  try {
    const data = await partnerService.createPartner(req.body, req.user.id, req);
    return ApiResponse.created(res, data, 'Partner created');
  } catch (error) {
    return next(error);
  }
}

export async function update(req, res, next) {
  try {
    const data = await partnerService.updatePartner(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, data, 'Partner updated');
  } catch (error) {
    return next(error);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const data = await partnerService.updatePartnerStatus(req.params.id, req.body.status, req.user.id, req);
    return ApiResponse.ok(res, data, 'Partner status updated');
  } catch (error) {
    return next(error);
  }
}
