import { Server } from 'socket.io';
import { verifyAccessToken } from './jwt.js';
import { buildCorsOptions } from './cors.js';
import { logger } from '../utils/logger.js';

let ioInstance = null;

export function initSocket(httpServer) {
  const corsOptions = buildCorsOptions();
  ioInstance = new Server(httpServer, {
    cors: corsOptions,
    transports: ['websocket', 'polling'],
  });

  ioInstance.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization || '').replace(/^Bearer\s+/i, '').trim();

      if (!token) {
        socket.user = { id: null, role: 'GUEST' };
        return next();
      }

      const decoded = verifyAccessToken(token);
      socket.user = { id: decoded.sub, role: decoded.role };
      return next();
    } catch {
      socket.user = { id: null, role: 'GUEST' };
      return next();
    }
  });

  ioInstance.on('connection', (socket) => {
    const { id, role } = socket.user;
    socket.join('public:updates');
    if (role && role !== 'GUEST' && id) {
      socket.join(`role:${role}`);
      socket.join(`user:${id}`);
    }
    logger.debug(`Socket connected: ${id || 'guest'} (${role})`);

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${id}`);
    });
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

/**
 * Emits a real-time event only to authorized rooms.
 */
export function emitPlatformEvent(event, payload = {}, { roles = [], userIds = [], broadcastAll = false } = {}) {
  if (!ioInstance) return;

  if (broadcastAll) {
    ioInstance.emit(event, payload);
    return;
  }

  let target = ioInstance;
  const rooms = [
    ...roles.map((r) => `role:${r}`),
    ...userIds.filter(Boolean).map((id) => `user:${String(id)}`),
  ];

  if (!rooms.length) return;
  for (const room of rooms) {
    target = target.to(room);
  }
  target.emit(event, payload);
}
