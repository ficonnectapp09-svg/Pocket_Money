import { env } from './env.js';

export const firebaseConfig = {
  projectId: env.firebaseProjectId,
  isConfigured: Boolean(env.firebaseProjectId),
};
