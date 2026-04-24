/**
 * Domain - Submissions Context
 * Énumérations et types pour les soumissions
 */

export enum Urgency {
  NORMAL = 'NORMAL',
  URGENT = 'URGENT',
}

export enum IntendedUse {
  SYNTHESIS_REAGENT = 'SYNTHESIS_REAGENT',
  SOLVENT = 'SOLVENT',
  REFERENCE_MATERIAL = 'REFERENCE_MATERIAL',
  STANDARD = 'STANDARD',
  CLEANING_AGENT = 'CLEANING_AGENT',
  OTHER = 'OTHER',
}

export enum PhysicalForm {
  LIQUID = 'LIQUID',
  POWDER = 'POWDER',
  SOLID = 'SOLID',
  GAS = 'GAS',
  OTHER = 'OTHER',
}

export enum AdminSubmissionStatus {
  NOT_EVALUATED = 'NOT_EVALUATED',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  APPROVED_ALL = 'APPROVED_ALL',
  APPROVED_WITH_CONDITIONS = 'APPROVED_WITH_CONDITIONS',
  REJECTED = 'REJECTED',
}

export type ChemicalSubmission = {
  id: number;
  createdAt: Date;
  requesterName: string;
  department: string;
  projectName: string;
  commercialName: string;
  chemicalName: string;
  urgency: string;
  // ... autres champs selon la structure Prisma
};
