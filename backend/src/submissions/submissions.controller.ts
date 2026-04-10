import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../api/auth/jwt-auth.guard';
import { RequirePermissions } from '../api/auth/permissions.decorator';
import { PermissionsGuard } from '../api/auth/permissions.guard';
import { PdfService } from '../pdf/pdf.service';
import { Permission } from '../domain/auth/permissions';
import { CreateChemicalProductRequestDto } from './dto/create-submission.dto';
import { UpdateAdminSectionsDto } from './dto/update-admin.dto';
import { SubmissionsService } from './submissions.service';

@Controller()
export class SubmissionsController {
  constructor(
    private readonly submissions: SubmissionsService,
    private readonly pdf: PdfService,
  ) {}

  @Post('public/submit')
  async submit(@Body() dto: CreateChemicalProductRequestDto) {
    const created = await this.submissions.create(dto);
    return { id: created.id };
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.SUBMISSIONS_READ)
  @Get('admin/submissions/stats')
  async statsAdmin() {
    return this.submissions.getStats();
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.SUBMISSIONS_READ)
  @Get('admin/submissions')
  async listAdmin(
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '10',
    @Query('search') search?: string,
    @Query('department') department?: string,
    @Query('urgency') urgency?: string,
    @Query('after') after?: string,
    @Query('status') status?: string,
    @Query('decisionAfter') decisionAfter?: string,
    @Query('urgentOpen') urgentOpen?: string,
  ) {
    const afterDate = after ? new Date(after) : undefined;
    const decisionAfterDate = decisionAfter ? new Date(decisionAfter) : undefined;
    return this.submissions.listAdmin({
      page: Number(page) || 1,
      pageSize: Number(pageSize) || 10,
      search: search?.trim() || undefined,
      department: department?.trim() || undefined,
      urgency: urgency?.trim() || undefined,
      after: afterDate && !Number.isNaN(afterDate.getTime()) ? afterDate : undefined,
      status: status?.trim() || undefined,
      decisionAfter:
        decisionAfterDate && !Number.isNaN(decisionAfterDate.getTime()) ? decisionAfterDate : undefined,
      urgentOpen: urgentOpen?.trim() || undefined,
    });
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.SUBMISSIONS_READ)
  @Get('admin/submissions/:id')
  async getAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.submissions.getByIdAdmin(id);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.SUBMISSIONS_WRITE)
  @Patch('admin/submissions/:id')
  async updateAdmin(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAdminSectionsDto,
  ) {
    return this.submissions.updateAdmin(id, dto);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.SUBMISSIONS_READ)
  @Get('admin/submissions/:id/pdf')
  async pdfAdmin(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const submission = await this.submissions.getByIdAdmin(id);
    const pdfBuf = await this.pdf.generateSubmissionPdf(submission as any);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=submission-${id}.pdf`);
    res.send(pdfBuf);
  }
}
