import { env } from './env.js';

export function buildCorsOptions() {
  const allowedOrigins = [
    env.frontendAdminUrl,
    env.frontendManagerUrl,
    env.frontendUserUrl,
    'https://pocket-money-gilt.vercel.app',
    'https://pocket-money-3arq.vercel.app',
    'https://pocket-money-user-five.vercel.app',
  ]
    .filter(Boolean)
    .map((origin) => origin.replace(/\/+$/, ''));

  return {
    origin(origin, callback) {
      // Allow requests with no origin (mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      if (!env.isProd && /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  };
}
