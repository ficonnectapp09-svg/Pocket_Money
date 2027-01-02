import crypto from 'crypto';
import { addMinutes, isExpired } from '../../utils/dateHelpers.js';
import { logger } from '../../utils/logger.js';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';

export const OTP_TTL_MINUTES = 5;
export const OTP_COOLDOWN_SECONDS = 60;

export function normalizeIndianMobile(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(-10);
}

export function maskMobile(mobile = '') {
  const clean = normalizeIndianMobile(mobile);
  if (clean.length < 4) return '******';
  return `+91 ••••••${clean.slice(-4)}`;
}

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

export function createOtpPayload() {
  const otp = env.enableDemoOtp ? String(env.demoOtpCode || '123456') : generateOtpCode();
  return {
    otp,
    otpCodeHash: hashOtpCode(otp),
    otpExpiresAt: addMinutes(new Date(), OTP_TTL_MINUTES),
  };
}

export function verifyOtpPayload({ plainOtp, storedHash, expiresAt }) {
  if (!plainOtp || !storedHash || isExpired(expiresAt)) {
    return false;
  }
  const candidateHash = hashOtpCode(plainOtp);
  return crypto.timingSafeEqual(Buffer.from(candidateHash), Buffer.from(storedHash));
}

export async function dispatchOtp({ mobile, email, otp, purpose }) {
  const cleanMobile = mobile ? normalizeIndianMobile(mobile) : '';

  if (env.smsProviderApiKey && cleanMobile) {
    const provider = env.smsProvider || 'fast2sms';
    try {
      if (provider === 'msg91') {
        const res = await fetch('https://control.msg91.com/api/v5/otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            authkey: env.smsProviderApiKey,
          },
          body: JSON.stringify({
            template_id: env.smsTemplateId,
            mobile: `91${cleanMobile}`,
            otp,
          }),
        });
        if (!res.ok) {
          throw new Error(`MSG91 HTTP ${res.status}`);
        }
        return { delivered: true, channel: 'MSG91' };
      }

      if (provider === 'fast2sms') {
        const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
          method: 'POST',
          headers: {
            authorization: env.smsProviderApiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            route: env.smsTemplateId ? 'dlt' : 'otp',
            variables_values: otp,
            numbers: cleanMobile,
            ...(env.smsSenderId ? { sender_id: env.smsSenderId } : {}),
            ...(env.smsTemplateId ? { message: env.smsTemplateId } : {}),
          }),
        });
        if (!res.ok) {
          throw new Error(`Fast2SMS HTTP ${res.status}`);
        }
        return { delivered: true, channel: 'FAST2SMS' };
      }
    } catch (err) {
      logger.error('SMS OTP dispatch failed', { purpose, error: err.message });
      throw ApiError.internal('Unable to deliver OTP via SMS provider right now. Please try again.');
    }
  }

  // Demo OTP testing mode when no SMS provider key is configured and ENABLE_DEMO_OTP is not 'false'
  if (env.enableDemoOtp) {
    logger.info(`Demo OTP active [${purpose}] for ${cleanMobile || email}`);
    return { delivered: true, channel: 'DEMO_OTP' };
  }

  // Never expose OTP in production logs; require configured SMS provider in production
  if (env.isProd) {
    logger.warn('SMS_PROVIDER_API_KEY is not configured in production for OTP delivery', { purpose });
    throw new ApiError(503, 'SMS OTP service is not configured. Please contact support or use Email Login.');
  }

  logger.debug(`OTP dispatched [${purpose}] for ${cleanMobile || email}`);
  return { delivered: true, channel: 'DEV_LOG' };
}
