/**
 * Infrastructure - Auth Context
 * Implémentation du référentiel utilisateur avec Prisma
 */

import type { User } from '../domain/user';
import type { UserRepository } from '../domain/user.repository';
import { PrismaService } from '../../core/infrastructure/database/prisma.service';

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

  async findById(id: number): Promise<User | null> {
    const found = await this.prisma.user.findUnique({ where: { id } });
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
        permissions: input.permissions || 0,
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

  async update(id: number, input: Partial<User>): Promise<User> {
    const updated = await this.prisma.user.update({
      where: { id },
      data: input as any,
    });

    return {
      id: updated.id,
      firstName: updated.firstName,
      lastName: updated.lastName,
      email: updated.email,
      passwordHash: updated.passwordHash,
      permissions: updated.permissions,
    };
  }

  async delete(id: number): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }
}
