import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as withdrawalService from '../service/withdrawal.service.js';

export async function request(req, res, next) {
  try {
    const data = await withdrawalService.requestWithdrawal(req.user.id, req.body, req);
    return ApiResponse.created(res, data, 'Withdrawal request submitted');
  } catch (error) {
    return next(error);
  }
}

export async function myWithdrawals(req, res, next) {
  try {
    const result = await withdrawalService.getUserWithdrawals(req.user.id, req.query);
    return ApiResponse.ok(res, result.items, 'Withdrawals fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function adminList(req, res, next) {
  try {
    const result = await withdrawalService.getAllWithdrawalsForAdmin(req.query);
    return ApiResponse.ok(res, result.items, 'Withdrawals fetched', result.meta);
  } catch (error) {
    return next(error);
  }
}

export async function approve(req, res, next) {
  try {
    const data = await withdrawalService.approveWithdrawal(req.params.id, req.user.id, req);
    return ApiResponse.ok(res, data, 'Withdrawal approved');
  } catch (error) {
    return next(error);
  }
}

export async function reject(req, res, next) {
  try {
    const data = await withdrawalService.rejectWithdrawal(req.params.id, req.body.reason, req.user.id, req);
    return ApiResponse.ok(res, data, 'Withdrawal rejected and funds released');
  } catch (error) {
    return next(error);
  }
}

export async function processing(req, res, next) {
  try {
    const data = await withdrawalService.markWithdrawalProcessing(req.params.id, req.user.id, req);
    return ApiResponse.ok(res, data, 'Withdrawal marked Processing');
  } catch (error) {
    return next(error);
  }
}

export async function markPaid(req, res, next) {
  try {
    const data = await withdrawalService.markWithdrawalPaid(req.params.id, req.body, req.user.id, req);
    return ApiResponse.ok(res, data, 'Withdrawal marked Paid');
  } catch (error) {
    return next(error);
  }
}

export async function markFailed(req, res, next) {
  try {
    const data = await withdrawalService.markWithdrawalFailed(req.params.id, req.body.reason, req.user.id, req);
    return ApiResponse.ok(res, data, 'Withdrawal marked Failed and funds released');
  } catch (error) {
    return next(error);
  }
}
