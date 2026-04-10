export class InvalidCredentialsError extends Error {
  override name = 'InvalidCredentialsError';
}

export class EmailAlreadyUsedError extends Error {
  override name = 'EmailAlreadyUsedError';
}
