export const AUTH_TOKENS = {
  userRepository: Symbol('AUTH_USER_REPOSITORY'),
  passwordHasher: Symbol('AUTH_PASSWORD_HASHER'),
  tokenService: Symbol('AUTH_TOKEN_SERVICE'),
} as const;
