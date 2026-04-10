import type { User } from './user';

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  create(input: {
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    permissions?: number;
  }): Promise<User>;
}
