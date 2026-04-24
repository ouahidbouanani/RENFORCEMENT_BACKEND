/**
 * Interfaces pour Passport et JWT
 * Abstraction des concepts d'authentification
 */

/**
 * Interface pour le payload JWT
 */
export interface IJwtPayload {
  sub: number; // User ID
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
  permissions: number;
  iat?: number;
  exp?: number;
}

/**
 * Interface pour l'utilisateur authentifié
 */
export interface IAuthenticatedUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
  permissions: number;
}

/**
 * Interface pour le contexte de la requête avec utilisateur
 */
export interface IAuthenticatedRequest {
  user: IAuthenticatedUser;
  headers: Record<string, string>;
}

/**
 * Interface pour le résultat du login
 */
export interface ILoginResult {
  access_token: string;
  user?: IAuthenticatedUser;
}

/**
 * Interface pour les données de token
 */
export interface ITokenData {
  accessToken: string;
  expiresIn?: number;
  tokenType?: string;
}

/**
 * Interface pour le service de token
 */
export interface ITokenService {
  sign(payload: any, options?: any): Promise<string>;
  verify(token: string): Promise<IJwtPayload>;
}
