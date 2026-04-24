/**
 * Module PDF Export Context
 */

import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../core/infrastructure/infrastructure.module';
import { PdfExportApplicationService } from './app/pdf-export.application.service';
import { PdfGeneratorService } from './infra/pdf-generator.service';

@Module({
  imports: [InfrastructureModule],
  providers: [PdfGeneratorService, PdfExportApplicationService],
  exports: [PdfExportApplicationService],
})
export class PdfExportModule {}
