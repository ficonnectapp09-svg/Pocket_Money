import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as leadService from '../service/lead.service.js';

export async function submit(req, res, next) {
  try {
    const lead = await leadService.submitLead(req.body, req.user.id, req);
    return ApiResponse.created(res, lead, 'Lead submitted successfully');
  } catch (error) {
    return next(error);
  }
}

export async function myLeads(req, res, next) {
  try {
    const result = await leadService.getUserLeads(req.user.id, req.query);
    return ApiResponse.ok(res, result.items, 'Leads fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const lead = await leadService.getUserLeadById(req.params.id, req.user.id);
    return ApiResponse.ok(res, lead);
  } catch (error) {
    return next(error);
  }
}

export async function provideInfo(req, res, next) {
  try {
    const lead = await leadService.provideAdditionalInfo(req.params.id, req.user.id, req.body, req);
    return ApiResponse.ok(res, lead, 'Additional information submitted');
  } catch (error) {
    return next(error);
  }
}
