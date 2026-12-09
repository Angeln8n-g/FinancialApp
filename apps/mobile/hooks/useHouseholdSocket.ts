import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { io, Socket } from 'socket.io-client';
import { getApiUrl } from '@/constants/Api';

/**
 * Hook de sincronización en tiempo real vía Socket.io + revalidación en foco.
 * Paridad 1:1 con apps/web/src/hooks/useHouseholdSocket.ts
 */
export function useHouseholdSocket(
  householdId?: string,
  onDataChanged?: (data?: any) => void,
) {
  const appState = useRef(AppState.currentState);
  const onDataChangedRef = useRef(onDataChanged);

  useEffect(() => {
    onDataChangedRef.current = onDataChanged;
  }, [onDataChanged]);

  useEffect(() => {
    if (!householdId) return;

    const apiUrl = getApiUrl();
    const socket: Socket = io(apiUrl, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    const handleConnect = () => {
      socket.emit('join_household', { householdId });
    };

    if (socket.connected) {
      handleConnect();
    } else {
      socket.on('connect', handleConnect);
    }

    const handleDataChanged = (data: any) => {
      onDataChangedRef.current?.(data);
    };

    socket.on('household_data_changed', handleDataChanged);

    // Revalidación automática cuando la app vuelve al primer plano
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        if (!socket.connected) {
          socket.connect();
        }
        onDataChangedRef.current?.({ reason: 'app_foreground' });
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
      socket.off('connect', handleConnect);
      socket.off('household_data_changed', handleDataChanged);
      if (socket.connected) {
        socket.disconnect();
      } else {
        socket.close();
      }
    };
  }, [householdId]);
}
