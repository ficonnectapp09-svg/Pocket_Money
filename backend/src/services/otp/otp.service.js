import crypto from 'crypto';
import { addMinutes, isExpired } from '../../utils/dateHelpers.js';
import { logger } from '../../utils/logger.js';
import { env } from '../../config/env.js';

const OTP_TTL_MINUTES = 10;

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

export function createOtpPayload() {
  const otp = generateOtpCode();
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
  // Provider integration (SMS/Email) will be wired when SMS_PROVIDER_API_KEY is configured.
  // Never expose OTP in production logs.
  if (!env.isProd) {
    logger.debug(`OTP dispatched [${purpose}] for ${mobile || email}`);
  }
  return { delivered: true, channel: env.smsProviderApiKey ? 'SMS' : 'LOG' };
}
