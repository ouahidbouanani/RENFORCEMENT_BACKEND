import type { User } from '../../domain/auth/user';
import type { UserRepository } from '../../domain/auth/user.repository';
import { PrismaService } from '../prisma/prisma.service';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    const found = await this.prisma.user.findUnique({ where: { email } });
    if (!found) return null;

    return {
      id: found.id,
      firstName: found.firstName,
      lastName: found.lastName,
      email: found.email,
      passwordHash: found.passwordHash,
      permissions: found.permissions,
    };
  }

  async create(input: {
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    permissions?: number;
  }): Promise<User> {
    const created = await this.prisma.user.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        passwordHash: input.passwordHash,
        permissions: input.permissions,
      },
    });

    return {
      id: created.id,
      firstName: created.firstName,
      lastName: created.lastName,
      email: created.email,
      passwordHash: created.passwordHash,
      permissions: created.permissions,
    };
  }
}
