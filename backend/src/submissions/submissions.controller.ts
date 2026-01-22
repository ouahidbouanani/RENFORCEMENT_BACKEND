import { Controller, Get, Param, ParseIntPipe, Post, Query, Res, UseGuards, Body } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PdfService } from '../pdf/pdf.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { SubmissionsService } from './submissions.service';

@Controller()
export class SubmissionsController {
  constructor(
    private readonly submissions: SubmissionsService,
    private readonly pdf: PdfService,
  ) {}

  @Post('public/submit')
  async submit(@Body() dto: CreateSubmissionDto) {
    const created = await this.submissions.create(dto);
    return { id: created.id };
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/submissions')
  async listAdmin(
    @Query('page') page = '1',
    @Query('pageSize') pageSize = '10',
    @Query('search') search?: string,
  ) {
    return this.submissions.listAdmin({
      page: Number(page) || 1,
      pageSize: Number(pageSize) || 10,
      search: search?.trim() || undefined,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/submissions/:id')
  async getAdmin(@Param('id', ParseIntPipe) id: number) {
    return this.submissions.getByIdAdmin(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('admin/submissions/:id/pdf')
  async pdfAdmin(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const submission = await this.submissions.getByIdAdmin(id);
    const pdfBuf = await this.pdf.generateSubmissionPdf(submission as any);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=submission-${id}.pdf`);
    res.send(pdfBuf);
  }
}
