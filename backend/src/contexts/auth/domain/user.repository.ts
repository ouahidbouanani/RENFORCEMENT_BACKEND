/**
 * Domain - Auth Context
 * Interface (abstraction) du référentiel utilisateur
 */

import type { User } from './user';

export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  create(input: {
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    permissions?: number;
  }): Promise<User>;
  update(id: number, input: Partial<User>): Promise<User>;
  delete(id: number): Promise<void>;
}
