/**
 * Domain - Notifications Context
 * Types et interfaces pour les notifications en temps réel
 */

export type RealtimeNotification = {
  id: string;
  userId: number;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  createdAt: Date;
  read?: boolean;
};

export interface INotificationGateway {
  broadcastToAdmin(event: string, data: any): void;
  notifyUser(userId: number, event: string, data: any): void;
  broadcastToAll(event: string, data: any): void;
}
