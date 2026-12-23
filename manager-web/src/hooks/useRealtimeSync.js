import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { TOKEN_STORAGE_KEYS } from '../services/apiClient';

const SOCKET_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1').replace(/\/api\/v1\/?$/, '');

export function useRealtimeSync(enabled = true) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!enabled) return undefined;
    const token = localStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS);
    if (!token) return undefined;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
    });

    const invalidateAll = () => {
      qc.invalidateQueries({ queryKey: ['manager-leads'] });
      qc.invalidateQueries({ queryKey: ['manager-lead-detail'] });
      qc.invalidateQueries({ queryKey: ['manager-dashboard'] });
      qc.invalidateQueries({ queryKey: ['manager-activity'] });
      qc.invalidateQueries({ queryKey: ['mgr-projects'] });
      qc.invalidateQueries({ queryKey: ['mgr-bank-verifications'] });
      qc.invalidateQueries({ queryKey: ['mgr-notifications'] });
    };

    [
      'project:created',
      'project:updated',
      'project:activated',
      'project:paused',
      'project:archived',
      'reward:updated',
      'lead:submitted',
      'lead:updated',
      'lead:approved',
      'lead:rejected',
      'lead:duplicate',
      'lead:additional-info-requested',
      'bank:verification-requested',
      'bank:verification-updated',
      'user:bank-updated',
    ].forEach((ev) => socket.on(ev, invalidateAll));

    socket.on('notification:created', () => qc.invalidateQueries({ queryKey: ['mgr-notifications'] }));
    socket.io.on('reconnect', invalidateAll);

    return () => socket.disconnect();
  }, [enabled, qc]);
}
