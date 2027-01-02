import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authRateLimiter, otpRateLimiter } from '../../../middleware/rateLimiter.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import * as authController from '../controller/auth.controller.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginOtpSendSchema,
  loginOtpVerifySchema,
  loginSchema,
  logoutSchema,
  refreshTokenSchema,
  registerOtpSendSchema,
  registerOtpVerifySchema,
  registerSchema,
  resetPasswordSchema,
  verifyOtpSchema,
} from '../validation/auth.validation.js';

const router = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new User account and send OTP
 */
router.post('/register', authRateLimiter, validateRequest(registerSchema), authController.register);

/**
 * @openapi
 * /auth/verify-otp:
 *   post:
 *     tags: [Auth]
 *     summary: Verify user mobile OTP
 */
router.post('/verify-otp', otpRateLimiter, validateRequest(verifyOtpSchema), authController.verifyOtp);

router.get('/referral/:code', authController.validateReferralCode);
router.post('/register-otp/send', authRateLimiter, validateRequest(registerOtpSendSchema), authController.sendRegisterOtp);
router.post('/register-otp/verify', otpRateLimiter, validateRequest(registerOtpVerifySchema), authController.verifyRegisterOtp);
router.post('/login-otp/send', authRateLimiter, validateRequest(loginOtpSendSchema), authController.sendLoginOtp);
router.post('/login-otp/verify', otpRateLimiter, validateRequest(loginOtpVerifySchema), authController.verifyLoginOtp);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login for Super Admin, Common Manager, or User
 */
router.post('/login', authRateLimiter, validateRequest(loginSchema), authController.login);

/**
 * @openapi
 * /auth/refresh-token:
 *   post:
 *     tags: [Auth]
 *     summary: Rotate refresh token and issue new access/refresh tokens
 */
router.post('/refresh-token', authRateLimiter, validateRequest(refreshTokenSchema), authController.refreshToken);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout and revoke refresh token
 *     security:
 *       - bearerAuth: []
 */
router.post('/logout', authenticate, validateRequest(logoutSchema), authController.logout);

/**
 * @openapi
 * /auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Request password reset OTP
 */
router.post('/forgot-password', otpRateLimiter, validateRequest(forgotPasswordSchema), authController.forgotPassword);

/**
 * @openapi
 * /auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password using OTP
 */
router.post('/reset-password', authRateLimiter, validateRequest(resetPasswordSchema), authController.resetPassword);

router.post('/change-password', authenticate, validateRequest(changePasswordSchema), authController.changePassword);

export default router;
