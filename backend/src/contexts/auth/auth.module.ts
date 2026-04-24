/**
 * Module Auth Context
 * Importe et configure tous les éléments de l'authentification
 */

import { Module } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AUTH_TOKENS } from './app/auth.tokens';
import { LoginAdminUseCase } from './app/login-admin.usecase';
import { RegisterAdminUseCase } from './app/register-admin.usecase';
import { AuthController } from './api/auth.controller';
import { BcryptPasswordHasher } from './infra/bcrypt-password-hasher';
import { JwtStrategy } from './infra/jwt.strategy';
import { JwtTokenService } from './infra/jwt-token.service';
import { PrismaUserRepository } from './infra/prisma-user.repository';
import { InfrastructureModule } from '../core/infrastructure/infrastructure.module';

@Module({
  imports: [
    InfrastructureModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev_secret',
      signOptions: { expiresIn: '12h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    LoginAdminUseCase,
    RegisterAdminUseCase,
    JwtStrategy,
    {
      provide: AUTH_TOKENS.userRepository,
      useFactory: (prisma) => new PrismaUserRepository(prisma),
      inject: ['PrismaService'],
    },
    {
      provide: AUTH_TOKENS.passwordHasher,
      useFactory: () => new BcryptPasswordHasher(12),
    },
    {
      provide: AUTH_TOKENS.tokenService,
      useFactory: (jwt: JwtService) => new JwtTokenService(jwt),
      inject: [JwtService],
    },
  ],
  exports: [AUTH_TOKENS.userRepository, AUTH_TOKENS.passwordHasher, AUTH_TOKENS.tokenService, JwtStrategy],
})
export class AuthModule {}
