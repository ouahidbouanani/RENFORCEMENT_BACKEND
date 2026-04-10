import { JwtService } from '@nestjs/jwt';
import type { TokenService } from '../../app/auth/token.service';

export class JwtTokenService implements TokenService {
  constructor(private readonly jwt: JwtService) {}

  sign(payload: Record<string, unknown>): Promise<string> {
    return this.jwt.signAsync(payload);
  }
}
