import crypto from 'crypto';

/**
 * Generates a readable, collision-resistant prefixed identifier.
 * Example: PM-USR-20261215-A1B2C3
 */
export function generateId(prefix = 'PM') {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${randomPart}`;
}
