import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateSubmissionDto {
  @IsString()
  @MinLength(2)
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsIn(['IT', 'RH', 'Finance', 'Marketing', 'Autre'])
  department!: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsBoolean()
  acceptedConfidentiality!: boolean;

  @IsBoolean()
  acceptedTerms!: boolean;

  @IsOptional()
  @IsBoolean()
  wantsNewsletter?: boolean;
}
