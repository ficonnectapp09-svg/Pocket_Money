import http from 'http';
import { env, validateRequiredEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { initSocket } from './config/socket.js';
import { logger } from './utils/logger.js';
import app from './app.js';

async function startServer() {
  try {
    const missing = validateRequiredEnv();
    if (missing.length > 0) {
      logger.warn(`Missing environment variables: ${missing.join(', ')}`);
    }

    await connectDatabase();

    const httpServer = http.createServer(app);
    initSocket(httpServer);

    httpServer.listen(env.port, () => {
      logger.info(`Pocket Money backend + Socket.IO running on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      logger.info(`Received ${signal}. Shutting down gracefully...`);
      httpServer.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
}

startServer();
