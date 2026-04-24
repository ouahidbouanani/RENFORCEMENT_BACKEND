/**
 * API - Submissions Context
 * DTO pour la création de soumission
 */

import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export enum PhysicalForm {
  LIQUID = 'LIQUID',
  POWDER = 'POWDER',
  SOLID = 'SOLID',
  GAS = 'GAS',
  OTHER = 'OTHER',
}

export class CreateChemicalProductRequestDto {
  @IsNotEmpty()
  @IsString()
  requesterName!: string;

  @IsNotEmpty()
  @IsString()
  department!: string;

  @IsNotEmpty()
  @IsString()
  projectName!: string;

  @IsNotEmpty()
  @IsDateString()
  desiredAvailabilityDate!: string;

  @IsString()
  urgency!: string;

  @IsNotEmpty()
  @IsString()
  commercialName!: string;

  @IsNotEmpty()
  @IsString()
  chemicalName!: string;

  @IsNotEmpty()
  @IsString()
  needJustification!: string;

  @IsNotEmpty()
  @IsArray()
  @ArrayNotEmpty()
  intendedUses!: string[];

  @IsNotEmpty()
  @IsArray()
  @ArrayNotEmpty()
  usageLocations!: string[];

  @IsNotEmpty()
  @Type(() => Number)
  @Min(0)
  quantityPerManipulation!: number;

  @IsNotEmpty()
  @Type(() => Number)
  @Min(0)
  manipulationFrequency!: number;

  @IsNotEmpty()
  @IsString()
  manipulationFrequencyUnit!: string;

  @IsNotEmpty()
  @IsString()
  quantityUnit!: string;

  @IsNotEmpty()
  @IsEnum(PhysicalForm)
  physicalForm!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  physicalFormOther?: string;

  @IsOptional()
  @IsBoolean()
  isFinePowder?: boolean;

  @IsNotEmpty()
  @IsBoolean()
  sdsProvided!: boolean;

  @IsNotEmpty()
  @IsBoolean()
  storageClosedChemicalCabinet!: boolean;

  @IsNotEmpty()
  @IsBoolean()
  storageClosedRetentionTray!: boolean;

  @IsNotEmpty()
  @IsBoolean()
  storageClosedDoublePackaging!: boolean;

  // ... autres champs à ajouter selon le schéma Prisma
}
