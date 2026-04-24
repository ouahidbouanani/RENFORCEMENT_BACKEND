/**
 * Application - PDF Export Context
 * Service métier pour la génération PDF
 */

import { Injectable } from '@nestjs/common';
import { PdfGeneratorService } from '../infra/pdf-generator.service';

@Injectable()
export class PdfExportApplicationService {
  constructor(private readonly pdfGenerator: PdfGeneratorService) {}

  async generateSubmissionPdf(submission: any): Promise<Buffer> {
    return this.pdfGenerator.generateSubmissionPdf(submission);
  }

  async generateReportPdf(data: any): Promise<Buffer> {
    return this.pdfGenerator.generateReportPdf(data);
  }
}
