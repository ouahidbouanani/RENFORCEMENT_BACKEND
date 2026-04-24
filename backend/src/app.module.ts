/**
 * Module principal de l'application
 * Importe et configure tous les contextes métier
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './contexts/auth/auth.module';
import { SubmissionsModule } from './contexts/submissions/submissions.module';
import { NotificationsModule } from './contexts/notifications/notifications.module';
import { PdfExportModule } from './contexts/pdf-export/pdf-export.module';
import { InfrastructureModule } from './core/infrastructure/infrastructure.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Infrastructure partagée
    InfrastructureModule,

    // Contexts métier
    AuthModule,
    SubmissionsModule,
    NotificationsModule,
    PdfExportModule,
  ],
})
export class AppModule {}
