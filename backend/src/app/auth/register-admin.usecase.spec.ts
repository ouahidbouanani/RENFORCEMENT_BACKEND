import { RegisterAdminUseCase } from './register-admin.usecase';
import { InMemoryUserRepository } from '../../infra/testing/inmemory-user.repository';
import { EmailAlreadyUsedError } from '../../domain/auth/errors';
import type { PasswordHasher } from '../../domain/auth/password-hasher';
import type { TokenService } from './token.service';

class FakePasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hash:${plain}`;
  }

  async compare(): Promise<boolean> {
    throw new Error('not needed');
  }
}

class FakeTokenService implements TokenService {
  async sign(payload: Record<string, unknown>): Promise<string> {
    return `token:${String(payload.sub)}:${String(payload.email)}`;
  }
}

describe(RegisterAdminUseCase.name, () => {
  test('registers user', async () => {
    const repo = new InMemoryUserRepository();
    const useCase = new RegisterAdminUseCase(repo as any, new FakePasswordHasher() as any, new FakeTokenService() as any);

    const result = await useCase.execute({
      firstName: 'John',
      lastName: 'Doe',
      email: 'admin@example.com',
      password: 'secret123',
    });

    expect(result.access_token).toBe('token:1:admin@example.com');
  });

  test('throws EmailAlreadyUsedError when email already exists', async () => {
    const repo = new InMemoryUserRepository();
    await repo.create({ firstName: 'A', lastName: 'B', email: 'admin@example.com', passwordHash: 'hash:x' });

    const useCase = new RegisterAdminUseCase(repo as any, new FakePasswordHasher() as any, new FakeTokenService() as any);

    await expect(
      useCase.execute({
        firstName: 'John',
        lastName: 'Doe',
        email: 'admin@example.com',
        password: 'secret123',
      }),
    ).rejects.toBeInstanceOf(EmailAlreadyUsedError);
  });
});
