import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaService } from '../infra/prisma/prisma.service';
import { AdminNotifsGateway } from './admin-notifs.gateway';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev_secret',
    }),
  ],
  providers: [AdminNotifsGateway, PrismaService],
  exports: [AdminNotifsGateway],
})
export class RealtimeModule {}
