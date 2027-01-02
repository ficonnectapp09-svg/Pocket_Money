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

    const socket = io(SOCKET_URL, {
      ...(token ? { auth: { token } } : {}),
      transports: ['websocket', 'polling'],
      reconnection: true,
    });

    const invalidateProjects = () => {
      qc.invalidateQueries({ queryKey: ['user-categories'] });
      qc.invalidateQueries({ queryKey: ['user-wizard-categories'] });
      qc.invalidateQueries({ queryKey: ['user-projects'] });
      qc.invalidateQueries({ queryKey: ['user-project-detail'] });
      qc.invalidateQueries({ queryKey: ['user-wizard-projects'] });
      qc.invalidateQueries({ queryKey: ['user-dashboard'] });
      qc.invalidateQueries({ queryKey: ['user-banners'] });
    };

    const invalidateLeads = () => {
      qc.invalidateQueries({ queryKey: ['my-leads'] });
      qc.invalidateQueries({ queryKey: ['my-lead-detail'] });
      qc.invalidateQueries({ queryKey: ['user-dashboard'] });
    };

    const invalidateFinance = () => {
      qc.invalidateQueries({ queryKey: ['user-wallet'] });
      qc.invalidateQueries({ queryKey: ['user-wallet-txns'] });
      qc.invalidateQueries({ queryKey: ['user-withdrawals'] });
      qc.invalidateQueries({ queryKey: ['user-dashboard'] });
    };

    [
      'project:created',
      'project:updated',
      'project:activated',
      'project:paused',
      'project:archived',
      'category:updated',
      'reward:updated',
      'banner:updated',
    ].forEach((ev) => socket.on(ev, invalidateProjects));
    ['lead:submitted', 'lead:updated', 'lead:approved', 'lead:rejected', 'lead:duplicate', 'lead:additional-info-requested'].forEach((ev) =>
      socket.on(ev, invalidateLeads)
    );
    ['wallet:updated', 'reward:credited', 'transaction:created', 'withdrawal:requested', 'withdrawal:approved', 'withdrawal:rejected', 'withdrawal:processing', 'withdrawal:paid', 'team:member_joined', 'team:reward_updated'].forEach((ev) =>
      socket.on(ev, () => {
        invalidateFinance();
        qc.invalidateQueries({ queryKey: ['user-my-team'] });
        qc.invalidateQueries({ queryKey: ['user-team-hierarchy'] });
        qc.invalidateQueries({ queryKey: ['user-team-branch'] });
      })
    );
    socket.on('user:bank-updated', () => {
      qc.invalidateQueries({ queryKey: ['user-profile'] });
      qc.invalidateQueries({ queryKey: ['user-bank-status'] });
    });
    socket.on('bank:verification-updated', () => {
      qc.invalidateQueries({ queryKey: ['user-bank-status'] });
      qc.invalidateQueries({ queryKey: ['user-profile'] });
    });
    socket.on('notification:created', () => qc.invalidateQueries({ queryKey: ['user-notifications'] }));

    socket.io.on('reconnect', () => {
      invalidateProjects();
      invalidateLeads();
      invalidateFinance();
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled, qc]);
}
