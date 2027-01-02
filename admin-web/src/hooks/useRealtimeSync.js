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

    const invalidateAdmin = () => {
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      qc.invalidateQueries({ queryKey: ['admin-projects'] });
      qc.invalidateQueries({ queryKey: ['admin-projects-filter'] });
      qc.invalidateQueries({ queryKey: ['admin-rewards'] });
      qc.invalidateQueries({ queryKey: ['admin-leads'] });
      qc.invalidateQueries({ queryKey: ['admin-withdrawals'] });
      qc.invalidateQueries({ queryKey: ['admin-wallet-overview'] });
      qc.invalidateQueries({ queryKey: ['admin-ledger-txns'] });
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-notifications'] });
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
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
      'wallet:updated',
      'reward:credited',
      'withdrawal:requested',
      'withdrawal:approved',
      'withdrawal:rejected',
      'withdrawal:processing',
      'withdrawal:paid',
      'user:bank-updated',
      'bank:verification-requested',
      'bank:verification-updated',
      'notification:created',
      'banner:updated',
    ].forEach((ev) => socket.on(ev, invalidateAdmin));

    socket.io.on('reconnect', invalidateAdmin);

    return () => socket.disconnect();
  }, [enabled, qc]);
}
