/**
 * Application - Auth Context
 * Use case : Tokens d'authentification
 */

export const AUTH_TOKENS = {
  userRepository: Symbol('UserRepository'),
  passwordHasher: Symbol('PasswordHasher'),
  tokenService: Symbol('TokenService'),
} as const;
