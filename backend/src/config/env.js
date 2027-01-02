import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number.parseInt(process.env.PORT, 10) || 5000,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  awsRegion: process.env.AWS_REGION || '',
  awsS3Bucket: process.env.AWS_S3_BUCKET || '',
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
  smsProvider: (process.env.SMS_PROVIDER || '').toLowerCase(),
  smsProviderApiKey: process.env.SMS_PROVIDER_API_KEY || '',
  smsSenderId: process.env.SMS_SENDER_ID || '',
  smsTemplateId: process.env.SMS_TEMPLATE_ID || '',
  enableDemoOtp: !process.env.SMS_PROVIDER_API_KEY && process.env.ENABLE_DEMO_OTP !== 'false',
  demoOtpCode: process.env.DEMO_OTP_CODE || '123456',
  frontendAdminUrl: process.env.FRONTEND_ADMIN_URL || 'http://localhost:5173',
  frontendManagerUrl: process.env.FRONTEND_MANAGER_URL || 'http://localhost:5174',
  frontendUserUrl: process.env.FRONTEND_USER_URL || 'http://localhost:5175',
};

export function validateRequiredEnv() {
  const required = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (isProd && missing.length > 0) {
    throw new Error(`Missing required environment variables in production: ${missing.join(', ')}`);
  }
  return missing;
}
