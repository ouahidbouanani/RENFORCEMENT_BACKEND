/**
 * Domain - Auth Context
 * Entité utilisateur
 */

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  permissions: number;
};
