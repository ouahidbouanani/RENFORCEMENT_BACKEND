import { IsBoolean, IsDateString, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export enum IntrinsicRisk {
  LOW = 'LOW',
  MODERATE = 'MODERATE',
  HIGH = 'HIGH',
  VERY_HIGH = 'VERY_HIGH',
}

export enum UsageRisk {
  LOW = 'LOW',
  MODERATE = 'MODERATE',
  HIGH = 'HIGH',
}

export enum EhsDecision {
  APPROVED = 'APPROVED',
  APPROVED_WITH_CONDITIONS = 'APPROVED_WITH_CONDITIONS',
  PENDING = 'PENDING',
  REJECTED = 'REJECTED',
}

export enum PurchasingDecision {
  REFERENCED = 'REFERENCED',
  NOT_REFERENCED = 'NOT_REFERENCED',
}

export class UpdateAdminSectionsDto {
  // Section 6 – EHS Validation (Admin)
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ehsReviewerName?: string;

  @IsOptional()
  @IsBoolean()
  sdsCompliant?: boolean | null;

  @IsOptional()
  @IsEnum(IntrinsicRisk)
  intrinsicRisk?: IntrinsicRisk;

  @IsOptional()
  @IsEnum(UsageRisk)
  usageRisk?: UsageRisk;

  @IsOptional()
  @IsString()
  ehsComments?: string;

  @IsOptional()
  @IsEnum(EhsDecision)
  ehsDecision?: EhsDecision;

  @IsOptional()
  @IsString()
  rejectionJustification?: string;

  @IsOptional()
  @IsDateString()
  ehsDecisionDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  ehsSignature?: string;

  // Section 7 – Final Validation (Admin)
  @IsOptional()
  @IsEnum(PurchasingDecision)
  purchasingDecision?: PurchasingDecision;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  internalCode?: string;

  @IsOptional()
  @IsString()
  purchasingJustification?: string;

  @IsOptional()
  @IsDateString()
  referencingDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  purchasingSignature?: string;
}
