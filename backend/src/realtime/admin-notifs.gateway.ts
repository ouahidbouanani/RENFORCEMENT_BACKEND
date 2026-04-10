import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Permission, hasPermissions } from '../domain/auth/permissions';
import { PrismaService } from '../infra/prisma/prisma.service';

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

    const payload: any = await this.jwt.verifyAsync(token);
    const rawSub = payload?.sub;
    const userId = typeof rawSub === 'number' ? rawSub : Number(rawSub);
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
      throw new Error('Missing permission');
    }

    return user;
  }

  private extractToken(client: Socket): string | null {
    const authToken = client.handshake?.auth?.token;
    if (typeof authToken === 'string' && authToken.trim()) return authToken.trim();

    const header = client.handshake?.headers?.authorization;
    const raw = Array.isArray(header) ? header[0] : header;
    if (typeof raw !== 'string') return null;

    const match = raw.match(/^Bearer\s+(.+)$/i);
    return match?.[1]?.trim() || null;
  }

  emitSubmissionCreated(payload: unknown) {
    this.server.emit('submission.created', payload);
  }
}
