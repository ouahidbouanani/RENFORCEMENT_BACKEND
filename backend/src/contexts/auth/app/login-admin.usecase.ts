/**
 * Application - Auth Context
 * Use case : Login Admin
 */

import { Inject, Injectable } from '@nestjs/common';
import { AUTH_TOKENS } from './auth.tokens';
import type { TokenService } from './token.service.interface';
import type { UserRepository } from '../domain/user.repository';
import type { PasswordHasher } from '../domain/password-hasher';
import { InvalidCredentialsError } from '../domain/errors';

@Injectable()
export class LoginAdminUseCase {
  constructor(
    @Inject(AUTH_TOKENS.userRepository) private readonly users: UserRepository,
    @Inject(AUTH_TOKENS.passwordHasher) private readonly passwordHasher: PasswordHasher,
    @Inject(AUTH_TOKENS.tokenService) private readonly tokens: TokenService,
  ) {}

  async execute(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase();

    const user = await this.users.findByEmail(email);
    if (!user) throw new InvalidCredentialsError();

    const ok = await this.passwordHasher.compare(input.password, user.passwordHash);
    if (!ok) throw new InvalidCredentialsError();

    const payload = {
      sub: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: 'admin',
      permissions: user.permissions,
    };
    const access_token = await this.tokens.sign(payload);

    return { access_token };
  }
}
