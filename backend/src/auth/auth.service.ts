import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  private getAdminCreds() {
    const email = process.env.ADMIN_EMAIL || 'admin@company.com';
    const password = process.env.ADMIN_PASSWORD || 'admin123456';
    return { email, password };
  }

  private async passwordMatches(provided: string, stored: string) {
    // Allow either plaintext or bcrypt hash in env
    if (stored.startsWith('$2a$') || stored.startsWith('$2b$') || stored.startsWith('$2y$')) {
      return bcrypt.compare(provided, stored);
    }
    return provided === stored;
  }

  async login(email: string, password: string) {
    const admin = this.getAdminCreds();
    const okEmail = email.toLowerCase() === admin.email.toLowerCase();
    const okPass = await this.passwordMatches(password, admin.password);
    if (!okEmail || !okPass) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: 'admin', email: admin.email, role: 'admin' };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
