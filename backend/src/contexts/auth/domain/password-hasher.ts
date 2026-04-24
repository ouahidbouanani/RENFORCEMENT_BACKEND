/**
 * Domain - Auth Context
 * Interface (abstraction) du service de hashage de mot de passe
 */

export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
