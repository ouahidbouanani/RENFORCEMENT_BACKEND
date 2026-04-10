import { Module } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AUTH_TOKENS } from '../../app/auth/auth.tokens';
import { LoginAdminUseCase } from '../../app/auth/login-admin.usecase';
import { RegisterAdminUseCase } from '../../app/auth/register-admin.usecase';
import { AuthController } from './auth.controller';
import { BcryptPasswordHasher } from '../../infra/auth/bcrypt-password-hasher';
import { JwtStrategy } from '../../infra/auth/jwt.strategy';
import { JwtTokenService } from '../../infra/auth/jwt-token.service';
import { PrismaUserRepository } from '../../infra/auth/prisma-user.repository';
import { PrismaService } from '../../infra/prisma/prisma.service';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev_secret',
      signOptions: { expiresIn: '12h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    PrismaService,
    LoginAdminUseCase,
    RegisterAdminUseCase,
    JwtStrategy,
    {
      provide: AUTH_TOKENS.userRepository,
      useFactory: (prisma: PrismaService) => new PrismaUserRepository(prisma),
      inject: [PrismaService],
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
})
export class AuthModule {}
