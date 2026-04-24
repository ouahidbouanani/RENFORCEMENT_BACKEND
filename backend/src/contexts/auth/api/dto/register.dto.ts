/**
 * API - Auth Context
 * DTO pour l'enregistrement
 */

import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { Match } from './validators/match.decorator';

export class RegisterDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  firstName!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  lastName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  @Matches(/[a-z]/, { message: 'password must contain at least one lowercase letter' })
  password!: string;

  @IsString()
  @MinLength(6)
  @Match('password', { message: 'passwordConfirm must match password' })
  passwordConfirm!: string;
}
