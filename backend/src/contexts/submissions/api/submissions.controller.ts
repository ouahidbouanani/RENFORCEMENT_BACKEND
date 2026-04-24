/**
 * API - Submissions Context
 * Contrôleur pour les soumissions
 */

import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { SubmissionsApplicationService } from '../app/submissions.application.service';
import { CreateChemicalProductRequestDto } from './dto/create-submission.dto';

@Controller()
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsApplicationService) {}

  @Post('public/submit')
  async submit(@Body() dto: CreateChemicalProductRequestDto) {
    const created = await this.submissionsService.createSubmission(dto);
    return { id: created.id };
  }

  @Get('admin/submissions')
  async listAdmin(
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '10',
  ) {
    return this.submissionsService.getSubmissions(Number(page) || 1, Number(pageSize) || 10);
  }

  @Get('admin/submissions/:id')
  async getAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.submissionsService.getSubmissionById(id);
  }
}
