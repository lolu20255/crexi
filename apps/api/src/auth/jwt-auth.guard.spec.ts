import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import type { UsersService } from '../users/users.service.js';
import { JwtAuthGuard, type AuthenticatedRequest } from './jwt-auth.guard.js';

const USER_ID = 7;

describe('JwtAuthGuard', () => {
  let verifyAsync: ReturnType<typeof vi.fn>;
  let exists: ReturnType<typeof vi.fn>;
  let guard: JwtAuthGuard;

  beforeEach(() => {
    verifyAsync = vi.fn().mockResolvedValue({ sub: USER_ID });
    exists = vi.fn().mockResolvedValue(true);
    guard = new JwtAuthGuard({ verifyAsync } as unknown as JwtService, { exists } as unknown as UsersService);
  });

  it('sets the user id for a valid token of an existing user', async () => {
    const request = requestWith('Bearer good.token');

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true);

    expect(request.userId).toBe(USER_ID);
    expect(exists).toHaveBeenCalledWith(USER_ID);
  });

  it('rejects a missing or non-bearer header', async () => {
    await expect(guard.canActivate(contextFor(requestWith(undefined)))).rejects.toThrow(UnauthorizedException);
    await expect(guard.canActivate(contextFor(requestWith('Basic abc')))).rejects.toThrow(UnauthorizedException);
  });

  it('rejects an invalid or expired token', async () => {
    verifyAsync.mockRejectedValue(new Error('jwt expired'));

    await expect(guard.canActivate(contextFor(requestWith('Bearer old.token')))).rejects.toThrow(UnauthorizedException);
  });

  it('rejects a valid token whose user no longer exists', async () => {
    exists.mockResolvedValue(false);

    await expect(guard.canActivate(contextFor(requestWith('Bearer good.token')))).rejects.toThrow(UnauthorizedException);
  });
});

function requestWith(authorization: string | undefined): AuthenticatedRequest {
  return { headers: { authorization } } as AuthenticatedRequest;
}

function contextFor(request: AuthenticatedRequest): ExecutionContext {
  return { switchToHttp: () => ({ getRequest: () => request }) } as ExecutionContext;
}
