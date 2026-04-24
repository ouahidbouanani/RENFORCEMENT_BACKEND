/**
 * Module Submissions Context
 */

import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../core/infrastructure/infrastructure.module';
import { SubmissionsApplicationService } from './app/submissions.application.service';
import { SubmissionsController } from './api/submissions.controller';

@Module({
  imports: [InfrastructureModule],
  controllers: [SubmissionsController],
  providers: [SubmissionsApplicationService],
  exports: [SubmissionsApplicationService],
})
export class SubmissionsModule {}
