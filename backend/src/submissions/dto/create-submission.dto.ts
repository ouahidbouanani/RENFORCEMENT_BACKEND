import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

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

export enum ClpHazard {
  FLAMMABLE = 'FLAMMABLE',
  OXIDIZING = 'OXIDIZING',
  PRESSURIZED_GAS = 'PRESSURIZED_GAS',
  CORROSIVE = 'CORROSIVE',
  TOXIC = 'TOXIC',
  IRRITANT = 'IRRITANT',
  SENSITIZER = 'SENSITIZER',
  HEALTH_HAZARD = 'HEALTH_HAZARD',
  ENVIRONMENTAL = 'ENVIRONMENTAL',
  EXPLOSIVE = 'EXPLOSIVE',
}

export enum CmrStatus {
  YES = 'YES',
  NO = 'NO',
  UNKNOWN = 'UNKNOWN',
}

export enum ExposureRoute {
  INHALATION = 'INHALATION',
  SKIN = 'SKIN',
  EYE = 'EYE',
  INGESTION = 'INGESTION',
}

export enum CollectiveProtection {
  FUME_HOOD = 'FUME_HOOD',
  CHEMICAL_HOOD_D = 'CHEMICAL_HOOD_D',
  CHEMICAL_HOOD_F = 'CHEMICAL_HOOD_F',
  BIOSAFETY_CABINET = 'BIOSAFETY_CABINET',
  GLOVE_BOX = 'GLOVE_BOX',
  LOCAL_EXTRACTION = 'LOCAL_EXTRACTION',
  GENERAL_VENTILATION = 'GENERAL_VENTILATION',
  OTHER = 'OTHER',
}

export enum StorageTemperatureOption {
  MINUS_80 = 'MINUS_80',
  MINUS_20 = 'MINUS_20',
  RT = 'RT',
  TEMP_4_8 = 'TEMP_4_8',
  OTHER = 'OTHER',
}

export class CreateChemicalProductRequestDto {
  // Section 1 – General Information
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  requesterName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  department!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  projectName!: string;

  @IsDateString()
  desiredAvailabilityDate!: string;

  @IsEnum(Urgency)
  urgency!: Urgency;

  @ValidateIf((o) => o.urgency === Urgency.URGENT)
  @IsString()
  @IsNotEmpty()
  urgencyJustification!: string;

  // Section 2 – Chemical Product Identification
  @IsString()
  @IsNotEmpty()
  commercialName!: string;

  @IsString()
  @IsNotEmpty()
  chemicalName!: string;

  @IsOptional()
  @IsString()
  synonyms?: string;

  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  casNumber!: string;

  @IsOptional()
  @IsString()
  ceNumber?: string;

  @IsOptional()
  @IsString()
  suppliers?: string;

  @IsOptional()
  @IsString()
  supplierCatalogReference?: string;

  @IsOptional()
  @IsString()
  internalProductCode?: string;

  // Section 3 – Justification and Intended Use
  @IsString()
  @IsNotEmpty()
  needJustification!: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(IntendedUse, { each: true })
  intendedUses!: IntendedUse[];

  @ValidateIf((o) => Array.isArray(o.intendedUses) && o.intendedUses.includes(IntendedUse.OTHER))
  @IsString()
  @IsNotEmpty()
  otherIntendedUse!: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  usageLocations!: string[];

  @ValidateIf((o) => Array.isArray(o.usageLocations) && o.usageLocations.includes('OTHER'))
  @IsString()
  @IsNotEmpty()
  otherLocation!: string;

  @Transform(({ value }) => (value === '' || value === null || typeof value === 'undefined' ? undefined : value))
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantityPerManipulation!: number;

  @Transform(({ value }) => (value === '' || value === null || typeof value === 'undefined' ? undefined : value))
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  manipulationFrequency!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  manipulationFrequencyUnit!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  annualQuantity?: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  quantityUnit!: string;

  @IsEnum(PhysicalForm)
  physicalForm!: PhysicalForm;

  @ValidateIf((o) => o.physicalForm === PhysicalForm.OTHER)
  @IsString()
  @IsNotEmpty()
  physicalFormOther?: string;

  @ValidateIf((o) => o.physicalForm === PhysicalForm.POWDER)
  @IsIn([true, false, null])
  isFinePowder?: boolean | null;

  // Section 4 – Safety Information
  @IsBoolean()
  @IsIn([true], { message: 'La FDS doit être jointe' })
  sdsProvided!: boolean;

  @IsOptional()
  @IsString()
  sdsDocumentRef?: string;

  @IsArray()
  @IsEnum(ClpHazard, { each: true })
  clpHazards!: ClpHazard[];

  @IsString()
  @IsNotEmpty()
  hazardStatements!: string;

  @IsEnum(CmrStatus)
  isCMR!: CmrStatus;

  @ValidateIf((o) => o.isCMR === CmrStatus.YES)
  @IsString()
  @IsNotEmpty()
  cmrDetails!: string;

  @IsArray()
  @IsEnum(ExposureRoute, { each: true })
  exposureRoutes!: ExposureRoute[];

  @IsString()
  @IsNotEmpty()
  storageConditions!: string;

  @IsOptional()
  @IsString()
  incompatibleProducts?: string;

  @IsString()
  @IsNotEmpty()
  wasteType!: string;

  // Section 5 – Storage
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(StorageTemperatureOption, { each: true })
  storageClosedTemperatures!: StorageTemperatureOption[];

  @ValidateIf((o) => Array.isArray(o.storageClosedTemperatures) && o.storageClosedTemperatures.includes(StorageTemperatureOption.OTHER))
  @IsString()
  @IsNotEmpty()
  storageClosedTemperatureOther!: string;

  @IsBoolean()
  storageClosedChemicalCabinet!: boolean;

  @IsBoolean()
  storageClosedRetentionTray!: boolean;

  @IsBoolean()
  storageClosedDoublePackaging!: boolean;

  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(StorageTemperatureOption, { each: true })
  storageOpenTemperatures!: StorageTemperatureOption[];

  @ValidateIf((o) => Array.isArray(o.storageOpenTemperatures) && o.storageOpenTemperatures.includes(StorageTemperatureOption.OTHER))
  @IsString()
  @IsNotEmpty()
  storageOpenTemperatureOther!: string;

  @IsBoolean()
  storageOpenChemicalCabinet!: boolean;

  @IsBoolean()
  storageOpenRetentionTray!: boolean;

  @IsBoolean()
  storageOpenDoublePackaging!: boolean;

  @IsBoolean()
  storageOpenParafilmCap!: boolean;

  // Section 6 – Risk Analysis
  @IsString()
  @IsNotEmpty()
  processDescription!: string;

  @IsArray()
  @IsEnum(CollectiveProtection, { each: true })
  collectiveProtections!: CollectiveProtection[];

  @ValidateIf((o) => Array.isArray(o.collectiveProtections) && o.collectiveProtections.includes(CollectiveProtection.OTHER))
  @IsString()
  @IsNotEmpty()
  otherCollectiveProtection!: string;

  @IsString()
  @IsNotEmpty()
  glovesType!: string;

  @IsString()
  @IsNotEmpty()
  labCoatType!: string;

  @IsBoolean()
  safetyGlasses!: boolean;

  @IsOptional()
  @IsString()
  respiratoryProtection?: string;

  @IsBoolean()
  faceMask!: boolean;

  @IsOptional()
  @IsString()
  otherPPE?: string;

  @IsOptional()
  @IsString()
  organizationalMeasures?: string;

  @IsOptional()
  @IsString()
  substitutionOptions?: string;
}
