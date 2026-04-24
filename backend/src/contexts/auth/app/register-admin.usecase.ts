/**
 * Application - Auth Context
 * Use case : Register Admin
 */

import { Inject, Injectable } from '@nestjs/common';
import { AUTH_TOKENS } from './auth.tokens';
import type { TokenService } from './token.service.interface';
import type { UserRepository } from '../domain/user.repository';
import type { PasswordHasher } from '../domain/password-hasher';
import { EmailAlreadyUsedError } from '../domain/errors';
import { DEFAULT_ADMIN_PERMISSIONS } from '../domain/permissions';

@Injectable()
export class RegisterAdminUseCase {
  constructor(
    @Inject(AUTH_TOKENS.userRepository) private readonly users: UserRepository,
    @Inject(AUTH_TOKENS.passwordHasher) private readonly passwordHasher: PasswordHasher,
    @Inject(AUTH_TOKENS.tokenService) private readonly tokens: TokenService,
  ) {}

  async execute(input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) {
    const email = input.email.trim().toLowerCase();

    const existing = await this.users.findByEmail(email);
    if (existing) throw new EmailAlreadyUsedError();

    const passwordHash = await this.passwordHasher.hash(input.password);
    const created = await this.users.create({
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email,
      passwordHash,
      permissions: DEFAULT_ADMIN_PERMISSIONS,
    });

    const payload = {
      sub: created.id,
      email: created.email,
      firstName: created.firstName,
      lastName: created.lastName,
      role: 'admin',
      permissions: created.permissions,
    };
    const access_token = await this.tokens.sign(payload);

    return { access_token };
  }
}
