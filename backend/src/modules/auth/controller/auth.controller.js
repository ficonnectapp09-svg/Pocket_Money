import { ApiResponse } from '../../../utils/ApiResponse.js';
import * as authService from '../service/auth.service.js';

export async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body, req);
    return ApiResponse.created(res, result, 'Registration successful. Please verify your OTP.');
  } catch (error) {
    return next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const result = await authService.verifyUserOtp(req.body, req);
    return ApiResponse.ok(res, result, 'OTP verified successfully');
  } catch (error) {
    return next(error);
  }
}

export async function validateReferralCode(req, res, next) {
  try {
    const result = await authService.validateReferralCode(req.params.code);
    return ApiResponse.ok(res, result, 'Referral code validated');
  } catch (error) {
    return next(error);
  }
}

export async function sendRegisterOtp(req, res, next) {
  try {
    const result = await authService.sendRegisterOtp(req.body, req);
    return ApiResponse.ok(res, result, 'OTP sent successfully');
  } catch (error) {
    return next(error);
  }
}

export async function verifyRegisterOtp(req, res, next) {
  try {
    const result = await authService.verifyRegisterOtp(req.body, req);
    return ApiResponse.created(res, result, 'Registration completed successfully');
  } catch (error) {
    return next(error);
  }
}

export async function sendLoginOtp(req, res, next) {
  try {
    const result = await authService.sendLoginOtp(req.body, req);
    return ApiResponse.ok(res, result, 'Login OTP sent successfully');
  } catch (error) {
    return next(error);
  }
}

export async function verifyLoginOtp(req, res, next) {
  try {
    const result = await authService.verifyLoginOtp(req.body, req);
    return ApiResponse.ok(res, result, 'Login successful');
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginAccount(req.body, req);
    return ApiResponse.ok(res, result, 'Login successful');
  } catch (error) {
    return next(error);
  }
}

export async function refreshToken(req, res, next) {
  try {
    const result = await authService.refreshAuthToken(req.body);
    return ApiResponse.ok(res, result, 'Token refreshed successfully');
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const result = await authService.logoutAccount(
      {
        userId: req.user.id,
        role: req.user.role,
        refreshToken: req.body?.refreshToken,
      },
      req
    );
    return ApiResponse.ok(res, result, 'Logged out successfully');
  } catch (error) {
    return next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const result = await authService.forgotPassword(req.body);
    return ApiResponse.ok(res, result, 'If the account exists, an OTP has been sent.');
  } catch (error) {
    return next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const result = await authService.resetPassword(req.body, req);
    return ApiResponse.ok(res, result, 'Password has been reset successfully');
  } catch (error) {
    return next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const result = await authService.changePassword(
      { userId: req.user.id, role: req.user.role, ...req.body },
      req
    );
    return ApiResponse.ok(res, result, 'Password changed successfully');
  } catch (error) {
    return next(error);
  }
}
