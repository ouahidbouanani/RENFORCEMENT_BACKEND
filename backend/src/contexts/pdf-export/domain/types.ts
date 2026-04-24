/**
 * Domain - PDF Export Context
 * Types pour l'export PDF
 */

export type SubmissionForPdf = {
  id: number;
  createdAt: Date;
  requesterName: string;
  department: string;
  projectName: string;
  desiredAvailabilityDate: Date;
  urgency: string;
  commercialName: string;
  chemicalName: string;
  // ... autres champs selon la structure Prisma
};

export interface IPdfGenerator {
  generateSubmissionPdf(submission: SubmissionForPdf): Promise<Buffer>;
  generateReportPdf(data: any): Promise<Buffer>;
}
