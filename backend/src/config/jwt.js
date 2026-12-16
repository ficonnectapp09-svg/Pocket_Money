import jwt from 'jsonwebtoken';
import { env } from './env.js';
import { ApiError } from '../utils/ApiError.js';

function getAccessSecret() {
  if (!env.jwtSecret) {
    if (env.nodeEnv === 'test') return 'test-access-secret';
    throw ApiError.internal('JWT_SECRET is not configured');
  }
  return env.jwtSecret;
}

function getRefreshSecret() {
  if (!env.jwtRefreshSecret) {
    if (env.nodeEnv === 'test') return 'test-refresh-secret';
    throw ApiError.internal('JWT_REFRESH_SECRET is not configured');
  }
  return env.jwtRefreshSecret;
}

export function signAccessToken(payload) {
  return jwt.sign(payload, getAccessSecret(), {
    expiresIn: env.jwtExpiresIn,
  });
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, getRefreshSecret(), {
    expiresIn: env.jwtRefreshExpiresIn,
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getAccessSecret());
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, getRefreshSecret());
}
