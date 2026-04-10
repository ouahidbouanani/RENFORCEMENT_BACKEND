import type { User } from '../../domain/auth/user';
import type { UserRepository } from '../../domain/auth/user.repository';

export class InMemoryUserRepository implements UserRepository {
  private nextId = 1;
  private readonly byEmail = new Map<string, User>();

  async findByEmail(email: string): Promise<User | null> {
    return this.byEmail.get(email) ?? null;
  }

  async create(input: {
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    permissions?: number;
  }): Promise<User> {
    const user: User = {
      id: this.nextId++,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      passwordHash: input.passwordHash,
      permissions: input.permissions ?? 0,
    };

    this.byEmail.set(input.email, user);
    return user;
  }
}
