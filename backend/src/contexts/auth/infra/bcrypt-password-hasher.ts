/**
 * Infrastructure - Auth Context
 * Implémentation du service de hashage avec bcrypt
 */

import * as bcrypt from 'bcrypt';
import type { PasswordHasher } from '../domain/password-hasher';

export class BcryptPasswordHasher implements PasswordHasher {
  constructor(private readonly rounds = 12) {}

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.rounds);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
