/**
 * Infrastructure - Notifications Context
 * Gateway WebSocket pour les notifications admin
 */

import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { hasPermissions, Permission } from '../../auth/domain/permissions';
import { PrismaService } from '../../../core/infrastructure/database/prisma.service';

@WebSocketGateway({
  namespace: '/admin-notifs',
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  },
})
export class AdminNotifsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(AdminNotifsGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const user = await this.authenticateClient(client);
      client.data.user = user;
      this.logger.verbose(`Client connected: ${client.id} (userId=${user.id})`);
    } catch (e: any) {
      const msg = typeof e?.message === 'string' ? e.message : 'Unauthorized';
      this.logger.warn(`Connection refused: ${client.id} (${msg})`);
      try {
        client.emit('auth_error', { message: msg });
      } finally {
        client.disconnect(true);
      }
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data?.user?.id;
    this.logger.verbose(`Client disconnected: ${client.id}${userId ? ` (userId=${userId})` : ''}`);
  }

  private async authenticateClient(client: Socket) {
    const token = this.extractToken(client);
    if (!token) throw new Error('Missing token');

    const payload = await this.jwt.verifyAsync(token);
    const userId = typeof payload?.sub === 'number' ? payload.sub : Number(payload?.sub);

    if (!Number.isFinite(userId)) throw new Error('Invalid token');

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        permissions: true,
      },
    });

    if (!user) throw new Error('User not found');

    if (!hasPermissions(user.permissions, Permission.SUBMISSIONS_READ)) {
      throw new Error('Insufficient permissions');
    }

    return user;
  }

  private extractToken(client: Socket): string | null {
    const auth = client.handshake.auth;
    if (typeof auth?.token === 'string') return auth.token;

    const headerAuth = client.handshake.headers['authorization'];
    if (typeof headerAuth === 'string') {
      const parts = headerAuth.split(' ');
      if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') {
        return parts[1];
      }
    }

    return null;
  }

  broadcastToAdmin(event: string, data: any) {
    this.server.emit(event, data);
  }

  notifyUser(userId: number, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  broadcastToAll(event: string, data: any) {
    this.server.emit(event, data);
  }
}
