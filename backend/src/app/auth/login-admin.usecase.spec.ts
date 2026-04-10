import { LoginAdminUseCase } from './login-admin.usecase';
import { InMemoryUserRepository } from '../../infra/testing/inmemory-user.repository';
import { InvalidCredentialsError } from '../../domain/auth/errors';
import type { PasswordHasher } from '../../domain/auth/password-hasher';
import type { TokenService } from './token.service';

class FakePasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hash:${plain}`;
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return hash === `hash:${plain}`;
  }
}

class FakeTokenService implements TokenService {
  async sign(payload: Record<string, unknown>): Promise<string> {
    return `token:${String(payload.sub)}:${String(payload.email)}`;
  }
}

describe(LoginAdminUseCase.name, () => {
  test('returns access token for valid credentials', async () => {
    const repo = new InMemoryUserRepository();
    const hasher = new FakePasswordHasher();
    const tokens = new FakeTokenService();

    await repo.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'admin@example.com',
      passwordHash: await hasher.hash('secret123'),
    });

    const useCase = new LoginAdminUseCase(repo as any, hasher as any, tokens as any);
    const result = await useCase.execute({ email: 'Admin@Example.com', password: 'secret123' });

    expect(result).toEqual({ access_token: 'token:1:admin@example.com' });
  });

  test('throws InvalidCredentialsError for unknown email', async () => {
    const repo = new InMemoryUserRepository();
    const useCase = new LoginAdminUseCase(repo as any, new FakePasswordHasher() as any, new FakeTokenService() as any);

    await expect(useCase.execute({ email: 'missing@example.com', password: 'secret123' })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });

  test('throws InvalidCredentialsError for wrong password', async () => {
    const repo = new InMemoryUserRepository();
    const hasher = new FakePasswordHasher();
    await repo.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'admin@example.com',
      passwordHash: await hasher.hash('secret123'),
    });

    const useCase = new LoginAdminUseCase(repo as any, hasher as any, new FakeTokenService() as any);

    await expect(useCase.execute({ email: 'admin@example.com', password: 'wrong' })).rejects.toBeInstanceOf(
      InvalidCredentialsError,
    );
  });
});
