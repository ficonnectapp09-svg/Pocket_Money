import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { ENV } from '../config/env';
import { getSession } from '../storage/secureStorage';

const SOCKET_URL = ENV.API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export function useRealtimeSync(isAuthenticated = false) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let socket = null;
    let mounted = true;

    (async () => {
      const session = await getSession();
      if (!mounted || !session?.accessToken) return;

      socket = io(SOCKET_URL, {
        auth: { token: session.accessToken },
        transports: ['websocket', 'polling'],
        reconnection: true,
      });

      const invalidateAdminCatalog = () => {
        qc.invalidateQueries({ queryKey: ['admin-mobile-categories'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-projects'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-rewards'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-dashboard'] });
      };

      const invalidateLeads = () => {
        qc.invalidateQueries({ queryKey: ['admin-mobile-leads'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-dashboard'] });
      };

      const invalidateFinance = () => {
        qc.invalidateQueries({ queryKey: ['admin-mobile-withdrawals'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-wallets'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-ledger'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-reports'] });
        qc.invalidateQueries({ queryKey: ['admin-mobile-dashboard'] });
      };

      [
        'project:created',
        'project:updated',
        'project:activated',
        'project:paused',
        'project:archived',
        'category:updated',
        'reward:updated',
      ].forEach((ev) => socket.on(ev, invalidateAdminCatalog));

      [
        'lead:submitted',
        'lead:updated',
        'lead:approved',
        'lead:rejected',
        'lead:duplicate',
        'lead:additional-info-requested',
      ].forEach((ev) => socket.on(ev, invalidateLeads));

      [
        'wallet:updated',
        'reward:credited',
        'transaction:created',
        'withdrawal:requested',
        'withdrawal:approved',
        'withdrawal:rejected',
        'withdrawal:processing',
        'withdrawal:paid',
      ].forEach((ev) => socket.on(ev, invalidateFinance));

      socket.on('notification:created', () =>
        qc.invalidateQueries({ queryKey: ['admin-mobile-notifications'] })
      );
      socket.on('user:profile-updated', () =>
        qc.invalidateQueries({ queryKey: ['admin-mobile-users'] })
      );
      socket.on('user:bank-updated', () =>
        qc.invalidateQueries({ queryKey: ['admin-mobile-users'] })
      );
    })();

    return () => {
      mounted = false;
      if (socket) socket.disconnect();
    };
  }, [isAuthenticated, qc]);
}
