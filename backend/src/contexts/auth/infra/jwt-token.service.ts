/**
 * Infrastructure - Auth Context
 * Implémentation du service de token JWT
 */

import { JwtService } from '@nestjs/jwt';
import type { TokenService } from '../app/token.service.interface';

export class JwtTokenService implements TokenService {
  constructor(private readonly jwt: JwtService) {}

  sign(payload: Record<string, unknown>): Promise<string> {
    return this.jwt.signAsync(payload);
  }

  verify(token: string): Promise<Record<string, unknown>> {
    return this.jwt.verifyAsync(token);
  }
}
