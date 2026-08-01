import { verifyToken } from '@clerk/backend';
import type { ExecutionContext } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EnvironmentVariables } from '../../../../config/environment-variables';
import { ClerkAuthGuard } from './clerk-auth.guard';

vi.mock('@clerk/backend', () => ({ verifyToken: vi.fn() }));

function createContext(headers: Record<string, string> = {}) {
  const request = { headers };
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  return { context, request };
}

describe('ClerkAuthGuard', () => {
  let reflector: Reflector;
  let config: ConfigService<EnvironmentVariables, true>;
  let guard: ClerkAuthGuard;

  beforeEach(() => {
    vi.mocked(verifyToken).mockReset();
    reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(false),
    } as unknown as Reflector;
    config = {
      get: vi.fn().mockReturnValue('PEM_KEY'),
    } as unknown as ConfigService<EnvironmentVariables, true>;
    guard = new ClerkAuthGuard(reflector, config);
  });

  it('allows @Public() routes without verifying a token', async () => {
    reflector.getAllAndOverride = vi.fn().mockReturnValue(true);
    const { context } = createContext();

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(verifyToken).not.toHaveBeenCalled();
  });

  it('rejects requests with no Authorization header', async () => {
    const { context } = createContext();

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(verifyToken).not.toHaveBeenCalled();
  });

  it('rejects when verifyToken throws', async () => {
    vi.mocked(verifyToken).mockRejectedValue(new Error('bad token'));
    const { context } = createContext({ authorization: 'Bearer bad' });

    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('allows valid tokens and attaches request.auth', async () => {
    vi.mocked(verifyToken).mockResolvedValue({ sub: 'user_1' } as never);
    const { context, request } = createContext({
      authorization: 'Bearer good',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request).toHaveProperty('auth', { userId: 'user_1' });
    expect(verifyToken).toHaveBeenCalledWith('good', { jwtKey: 'PEM_KEY' });
  });
});
