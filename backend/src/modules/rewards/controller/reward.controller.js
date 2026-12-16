import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as rewardService from '../service/reward.service.js';

export async function getProjectReward(req, res, next) {
  try {
    const snapshot = await rewardService.resolveEffectiveRewardForProject(req.params.id);
    return ApiResponse.ok(res, snapshot);
  } catch (error) {
    return next(error);
  }
}

export async function list(req, res, next) {
  try {
    const data = await rewardService.listRewardConfigurations();
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function history(req, res, next) {
  try {
    const data = await rewardService.listRewardHistory();
    return ApiResponse.ok(res, data);
  } catch (error) {
    return next(error);
  }
}

export async function create(req, res, next) {
  try {
    const data = await rewardService.createRewardConfiguration(req.body, req.user.id, req);
    return ApiResponse.created(res, data, 'Reward configuration created');
  } catch (error) {
    return next(error);
  }
}

export async function update(req, res, next) {
  try {
    const data = await rewardService.updateRewardConfiguration(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, data, 'Reward configuration updated');
  } catch (error) {
    return next(error);
  }
}
