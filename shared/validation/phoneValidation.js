export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

export function normalizeIndianMobile(mobile = '') {
  return String(mobile).replace(/\D/g, '').slice(-10);
}

export function isValidIndianMobile(mobile = '') {
  return INDIAN_MOBILE_REGEX.test(String(mobile).trim());
}
