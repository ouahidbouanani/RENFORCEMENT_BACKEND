/**
 * Interfaces pour Socket.io
 * Abstraction de la communication WebSocket en temps réel
 */

import type { Server, Socket } from 'socket.io';

/**
 * Interface pour la configuration Socket.io
 */
export interface ISocketServer {
  emit(event: string, data: any): void;
  to(room: string): any;
  in(room: string): any;
  disconnect(): void;
}

/**
 * Interface pour la connexion Socket.io client
 */
export interface ISocketClient {
  id: string;
  data: Record<string, any>;
  emit(event: string, data: any): void;
  join(room: string): void;
  leave(room: string): void;
  disconnect(close?: boolean): void;
}

/**
 * Interface pour les événements Socket.io
 */
export interface ISocketEvent<T = any> {
  event: string;
  data: T;
  timestamp: Date;
  userId?: number;
}

/**
 * Interface pour les notifications en temps réel
 */
export interface IRealtimeNotification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  createdAt: Date;
  userId?: number;
}

/**
 * Interface pour les émissions en masse
 */
export interface IBroadcastOptions {
  room?: string;
  excludeSocket?: string;
  namespace?: string;
}
