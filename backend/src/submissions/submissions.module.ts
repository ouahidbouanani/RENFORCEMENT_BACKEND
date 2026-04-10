import { Module } from '@nestjs/common';
import { PrismaService } from '../infra/prisma/prisma.service';
import { PdfService } from '../pdf/pdf.service';
import { RealtimeModule } from '../realtime/realtime.module';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService } from './submissions.service';
import { PermissionsGuard } from '../api/auth/permissions.guard';

@Module({
  imports: [RealtimeModule],
  controllers: [SubmissionsController],
  providers: [SubmissionsService, PrismaService, PdfService, PermissionsGuard],
})
export class SubmissionsModule {}
