'use client';

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_URL } from '../lib/api';

type HouseholdListener = (data: any) => void;

interface PooledSocketEntry {
  socket: Socket;
  listeners: Set<HouseholdListener>;
  connectHandler: () => void;
  dataHandler: (data: any) => void;
}

const householdSocketPool = new Map<string, PooledSocketEntry>();

/**
 * Hook para suscribirse en tiempo real a los eventos de sincronización del hogar familiar.
 * Reutiliza una única conexión WebSocket por householdId entre todos los componentes montados.
 */
export function useHouseholdSocket(
  householdId?: string,
  onDataChanged?: HouseholdListener,
) {
  const onDataChangedRef = useRef(onDataChanged);

  useEffect(() => {
    onDataChangedRef.current = onDataChanged;
  }, [onDataChanged]);

  useEffect(() => {
    if (!householdId) return;

    const listener: HouseholdListener = (data) => {
      onDataChangedRef.current?.(data);
    };

    let entry = householdSocketPool.get(householdId);
    if (!entry) {
      const socket: Socket = io(API_URL, {
        transports: ['polling', 'websocket'],
      });
      const listeners = new Set<HouseholdListener>();

      const connectHandler = () => {
        socket.emit('join_household', { householdId });
      };

      const dataHandler = (data: any) => {
        listeners.forEach((cb) => cb(data));
      };

      socket.on('connect', connectHandler);
      socket.on('household_data_changed', dataHandler);

      if (socket.connected) {
        connectHandler();
      }

      entry = { socket, listeners, connectHandler, dataHandler };
      householdSocketPool.set(householdId, entry);
    }

    entry.listeners.add(listener);

    return () => {
      const current = householdSocketPool.get(householdId);
      if (!current) return;
      current.listeners.delete(listener);

      if (current.listeners.size === 0) {
        current.socket.off('connect', current.connectHandler);
        current.socket.off('household_data_changed', current.dataHandler);
        if (current.socket.connected) {
          current.socket.disconnect();
        } else {
          current.socket.close();
        }
        householdSocketPool.delete(householdId);
      }
    };
  }, [householdId]);
}
