/**
 * Module Notifications Context
 */

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { InfrastructureModule } from '../../core/infrastructure/infrastructure.module';
import { AuthModule } from '../auth/auth.module';
import { NotificationsApplicationService } from './app/notifications.application.service';
import { AdminNotifsGateway } from './infra/admin-notifs.gateway';

@Module({
  imports: [
    InfrastructureModule,
    AuthModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev_secret',
    }),
  ],
  providers: [AdminNotifsGateway, NotificationsApplicationService],
  exports: [AdminNotifsGateway, NotificationsApplicationService],
})
export class NotificationsModule {}
