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
      if (!mounted) return;

      socket = io(SOCKET_URL, {
        ...(session?.accessToken ? { auth: { token: session.accessToken } } : {}),
        transports: ['websocket', 'polling'],
        reconnection: true,
      });

      const invalidateProjects = () => {
        qc.invalidateQueries({ queryKey: ['common-user-projects'] });
        qc.invalidateQueries({ queryKey: ['common-user-project-detail'] });
        qc.invalidateQueries({ queryKey: ['common-user-dashboard'] });
        qc.invalidateQueries({ queryKey: ['common-user-banners'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-projects'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-dashboard'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-leads'] });
      };

      const invalidateLeads = () => {
        qc.invalidateQueries({ queryKey: ['common-user-leads'] });
        qc.invalidateQueries({ queryKey: ['common-user-lead-detail'] });
        qc.invalidateQueries({ queryKey: ['common-user-dashboard'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-leads'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-lead-detail'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-dashboard'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-activity'] });
      };

      const invalidateFinance = () => {
        qc.invalidateQueries({ queryKey: ['common-user-wallet'] });
        qc.invalidateQueries({ queryKey: ['common-user-withdrawals'] });
        qc.invalidateQueries({ queryKey: ['common-user-dashboard'] });
        qc.invalidateQueries({ queryKey: ['common-user-leads'] });
        qc.invalidateQueries({ queryKey: ['common-user-lead-detail'] });
        qc.invalidateQueries({ queryKey: ['common-user-my-team'] });
      };

      [
        'project:created',
        'project:updated',
        'project:activated',
        'project:paused',
        'project:archived',
        'category:updated',
        'banner:updated',
        'reward:updated',
      ].forEach((ev) => socket.on(ev, invalidateProjects));
      ['lead:submitted', 'lead:updated', 'lead:approved', 'lead:rejected', 'lead:duplicate', 'lead:additional-info-requested'].forEach((ev) =>
        socket.on(ev, invalidateLeads)
      );
      ['wallet:updated', 'reward:credited', 'transaction:created', 'withdrawal:requested', 'withdrawal:approved', 'withdrawal:rejected', 'withdrawal:processing', 'withdrawal:paid', 'team:member_joined', 'team:reward_updated'].forEach((ev) =>
        socket.on(ev, () => {
          invalidateFinance();
          qc.invalidateQueries({ queryKey: ['common-user-my-team'] });
          qc.invalidateQueries({ queryKey: ['common-user-team-hierarchy'] });
        })
      );
      socket.on('user:bank-updated', () => {
        qc.invalidateQueries({ queryKey: ['common-user-profile'] });
        qc.invalidateQueries({ queryKey: ['common-user-bank-status'] });
      });
      socket.on('bank:verification-requested', () =>
        qc.invalidateQueries({ queryKey: ['common-mgr-bank-verifications'] })
      );
      socket.on('bank:verification-updated', () => {
        qc.invalidateQueries({ queryKey: ['common-user-bank-status'] });
        qc.invalidateQueries({ queryKey: ['common-user-profile'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-bank-verifications'] });
      });
      socket.on('user:profile-updated', () => {
        qc.invalidateQueries({ queryKey: ['common-user-profile'] });
        qc.invalidateQueries({ queryKey: ['common-user-dashboard'] });
      });
      socket.on('notification:created', () => {
        qc.invalidateQueries({ queryKey: ['common-user-notifications'] });
        qc.invalidateQueries({ queryKey: ['common-mgr-dashboard'] });
        qc.invalidateQueries({ queryKey: ['common-user-dashboard'] });
      });

      socket.io.on('reconnect', () => {
        invalidateProjects();
        invalidateLeads();
        invalidateFinance();
      });
    })();

    return () => {
      mounted = false;
      if (socket) socket.disconnect();
    };
  }, [isAuthenticated, qc]);
}
