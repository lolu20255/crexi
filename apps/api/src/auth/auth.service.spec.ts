import { UnauthorizedException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { User } from '../db/schema.js';
import type { UsersService } from '../users/users.service.js';
import { AuthService, INVALID_CREDENTIALS_MESSAGE } from './auth.service.js';

const PASSWORD = 'demo1234';
const TOKEN = 'signed.jwt.token';

describe('AuthService', () => {
  let demoUser: User;
  let findByEmail: ReturnType<typeof vi.fn>;
  let signAsync: ReturnType<typeof vi.fn>;
  let service: AuthService;

  beforeAll(async () => {
    demoUser = {
      id: 1,
      name: 'Demo Investor',
      email: 'demo@example.com',
      passwordHash: await bcrypt.hash(PASSWORD, 4),
      phone: null,
      company: null,
      createdAt: new Date('2026-01-01T00:00:00Z'),
    };
  });

  beforeEach(() => {
    findByEmail = vi.fn();
    signAsync = vi.fn().mockResolvedValue(TOKEN);
    service = new AuthService(
      { findByEmail } as unknown as UsersService,
      { signAsync } as unknown as JwtService,
    );
  });

  it('returns a token and the public user for valid credentials', async () => {
    findByEmail.mockResolvedValue(demoUser);

    const result = await service.login({ email: demoUser.email, password: PASSWORD });

    expect(signAsync).toHaveBeenCalledWith({ sub: demoUser.id });
    expect(result.accessToken).toBe(TOKEN);
    expect(result.user).toEqual({
      id: 1,
      email: 'demo@example.com',
      name: 'Demo Investor',
      phone: null,
      company: null,
      createdAt: demoUser.createdAt,
    });
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejects a wrong password with the contract message', async () => {
    findByEmail.mockResolvedValue(demoUser);

    const login = service.login({ email: demoUser.email, password: 'wrong-password' });

    await expect(login).rejects.toThrow(new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE));
    expect(signAsync).not.toHaveBeenCalled();
  });

  it('rejects an unknown email with the same message', async () => {
    findByEmail.mockResolvedValue(undefined);

    const login = service.login({ email: 'nobody@example.com', password: PASSWORD });

    await expect(login).rejects.toThrow(new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE));
    expect(signAsync).not.toHaveBeenCalled();
  });
});
