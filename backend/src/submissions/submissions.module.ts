import { Module } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { PdfService } from '../pdf/pdf.service';
import { SubmissionsController } from './submissions.controller';
import { SubmissionsService } from './submissions.service';

@Module({
  controllers: [SubmissionsController],
  providers: [SubmissionsService, PrismaService, PdfService],
})
export class SubmissionsModule {}
