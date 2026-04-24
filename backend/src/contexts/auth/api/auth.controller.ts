/**
 * API - Auth Context
 * Contrôleur pour l'authentification
 */

import { Body, ConflictException, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { LoginAdminUseCase } from '../app/login-admin.usecase';
import { RegisterAdminUseCase } from '../app/register-admin.usecase';
import { EmailAlreadyUsedError, InvalidCredentialsError } from '../domain/errors';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginAdmin: LoginAdminUseCase,
    private readonly registerAdmin: RegisterAdminUseCase,
  ) {}

  @Post('login')
  async login(@Body() dto: LoginDto) {
    try {
      return await this.loginAdmin.execute({ email: dto.email, password: dto.password });
    } catch (err) {
      if (err instanceof InvalidCredentialsError) {
        throw new UnauthorizedException('Invalid credentials');
      }
      throw err;
    }
  }

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    try {
      return await this.registerAdmin.execute({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: dto.password,
      });
    } catch (err) {
      if (err instanceof EmailAlreadyUsedError) {
        throw new ConflictException('Email already used');
      }
      throw err;
    }
  }
}
