import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as verificationService from '../service/verification.service.js';

export async function dashboard(req, res, next) {
  try {
    const data = await verificationService.getManagerDashboard(req.user.id);
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function listLeads(req, res, next) {
  try {
    const result = await verificationService.getCommonLeadQueue(req.query);
    return ApiResponse.ok(res, result.items, 'Lead queue fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function leadDetail(req, res, next) {
  try {
    const data = await verificationService.getManagerLeadDetail(req.params.id);
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function startVerification(req, res, next) {
  try {
    const lead = await verificationService.startVerification(req.params.id, req.user.id, req.body, req);
    return ApiResponse.ok(res, lead, 'Verification started');
  } catch (error) {
    return next(error);
  }
}

export async function approve(req, res, next) {
  try {
    const result = await verificationService.approveLead(req.params.id, req.user.id, req.body, req);
    return ApiResponse.ok(res, result, 'Lead approved');
  } catch (error) {
    return next(error);
  }
}

export async function reject(req, res, next) {
  try {
    const lead = await verificationService.rejectLead(req.params.id, req.user.id, req.body, req);
    return ApiResponse.ok(res, lead, 'Lead rejected');
  } catch (error) {
    return next(error);
  }
}

export async function markDuplicate(req, res, next) {
  try {
    const lead = await verificationService.markLeadDuplicate(req.params.id, req.user.id, req.body, req);
    return ApiResponse.ok(res, lead, 'Lead marked as duplicate');
  } catch (error) {
    return next(error);
  }
}

export async function requestInfo(req, res, next) {
  try {
    const lead = await verificationService.requestAdditionalInfo(req.params.id, req.user.id, req.body, req);
    return ApiResponse.ok(res, lead, 'Additional information requested');
  } catch (error) {
    return next(error);
  }
}

export async function activity(req, res, next) {
  try {
    const result = await verificationService.getManagerActivity(req.user.id, req.query);
    return ApiResponse.ok(res, result.items, 'Manager activity fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}
