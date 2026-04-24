/**
 * Domain - Auth Context
 * Erreurs métier d'authentification
 */

export class InvalidCredentialsError extends Error {
  override name = 'InvalidCredentialsError';
}

export class EmailAlreadyUsedError extends Error {
  override name = 'EmailAlreadyUsedError';
}

export class UserNotFoundError extends Error {
  override name = 'UserNotFoundError';
}

export class UnauthorizedError extends Error {
  override name = 'UnauthorizedError';
}
