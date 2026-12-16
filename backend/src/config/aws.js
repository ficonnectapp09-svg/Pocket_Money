import { env } from './env.js';

export const awsConfig = {
  region: env.awsRegion,
  bucket: env.awsS3Bucket,
  isConfigured: Boolean(env.awsRegion && env.awsS3Bucket && env.awsAccessKeyId && env.awsSecretAccessKey),
};
