import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as teamService from '../service/team.service.js';

export async function getMyTeam(req, res, next) {
  try {
    const data = await teamService.getMyTeamOverview(req.user.id, req.query);
    return ApiResponse.ok(res, data, 'Team overview fetched');
  } catch (error) {
    return next(error);
  }
}

export async function getMemberDetail(req, res, next) {
  try {
    const data = await teamService.getMemberDetails(req.user.id, req.params.memberId);
    return ApiResponse.ok(res, data, 'Team member details fetched');
  } catch (error) {
    return next(error);
  }
}

export async function saveRewardConfig(req, res, next) {
  try {
    const data = await teamService.upsertRewardConfig(req.user.id, req.body, req);
    return ApiResponse.ok(res, data, 'Reward sharing configuration saved');
  } catch (error) {
    return next(error);
  }
}

export async function distribute(req, res, next) {
  try {
    const data = await teamService.distributeTeamReward(req.user.id, req.body, req);
    return ApiResponse.ok(res, data, 'Team reward distributed');
  } catch (error) {
    return next(error);
  }
}

export async function listAdminTeams(_req, res, next) {
  try {
    const data = await teamService.getAdminTeamsOverview();
    return ApiResponse.ok(res, data, 'Admin teams fetched');
  } catch (error) {
    return next(error);
  }
}
