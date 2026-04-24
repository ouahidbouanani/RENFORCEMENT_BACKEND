/**
 * Application - Auth Context
 * Interface pour le service de token
 */

export interface TokenService {
  sign(payload: Record<string, unknown>): Promise<string>;
  verify(token: string): Promise<Record<string, unknown>>;
}
