import {
  registerSchema,
  verifyOtpSchema,
  loginSchema,
} from '../../src/modules/auth/validation/auth.validation.js';
import { createOtpPayload, verifyOtpPayload } from '../../src/services/otp/otp.service.js';

describe('Auth Validation & OTP Service', () => {
  test('accepts valid Indian mobile number starting with 6-9', () => {
    const { error } = registerSchema.validate({
      fullName: 'Aarav Sharma',
      mobile: '9876543210',
      email: 'aarav@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      pincode: '411001',
      termsAccepted: true,
    });
    expect(error).toBeUndefined();
  });

  test('rejects mobile numbers not starting with 6-9 or wrong length', () => {
    const { error } = registerSchema.validate({
      fullName: 'Aarav Sharma',
      mobile: '5876543210',
      email: 'aarav@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      pincode: '411001',
      termsAccepted: true,
    });
    expect(error).toBeDefined();
  });

  test('rejects registration when termsAccepted is false', () => {
    const { error } = registerSchema.validate({
      fullName: 'Aarav Sharma',
      mobile: '9876543210',
      email: 'aarav@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      state: 'Maharashtra',
      district: 'Pune',
      city: 'Pune',
      pincode: '411001',
      termsAccepted: false,
    });
    expect(error).toBeDefined();
  });

  test('validates 6-digit OTP payload generation and verification', () => {
    const { otp, otpCodeHash, otpExpiresAt } = createOtpPayload();
    expect(otp).toMatch(/^\d{6}$/);
    expect(verifyOtpPayload({ plainOtp: otp, storedHash: otpCodeHash, expiresAt: otpExpiresAt })).toBe(true);
    expect(verifyOtpPayload({ plainOtp: '000000', storedHash: otpCodeHash, expiresAt: otpExpiresAt })).toBe(false);
    expect(
      verifyOtpPayload({
        plainOtp: otp,
        storedHash: otpCodeHash,
        expiresAt: new Date(Date.now() - 1000),
      })
    ).toBe(false);
  });

  test('verifyOtpSchema requires 6-digit OTP', () => {
    const { error } = verifyOtpSchema.validate({ mobile: '9876543210', otp: '12345' });
    expect(error).toBeDefined();
  });

  test('loginSchema requires identifier and password', () => {
    const { error } = loginSchema.validate({ identifier: 'user@example.com', password: 'secret' });
    expect(error).toBeUndefined();
  });
});
