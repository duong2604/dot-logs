import { verifyToken } from '@clerk/backend';
import type { ExecutionContext } from '@nestjs/common';
import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Reflector } from '@nestjs/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EnvironmentVariables } from '../../../../config/environment-variables';
import type { IdentityResolverService } from '../../application/identity-resolver.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRES_TENANT_KEY } from '../decorators/requires-tenant.decorator';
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

function createReflector(
  overrides: { isPublic?: boolean; requiresTenant?: boolean } = {},
) {
  return {
    getAllAndOverride: vi.fn((key: string) => {
      if (key === IS_PUBLIC_KEY) return overrides.isPublic ?? false;
      if (key === REQUIRES_TENANT_KEY) return overrides.requiresTenant ?? false;
      return undefined;
    }),
  } as unknown as Reflector;
}

describe('ClerkAuthGuard', () => {
  let reflector: Reflector;
  let config: ConfigService<EnvironmentVariables, true>;
  let identityResolver: IdentityResolverService;
  let guard: ClerkAuthGuard;

  beforeEach(() => {
    vi.mocked(verifyToken).mockReset();
    reflector = createReflector();
    config = {
      get: vi.fn().mockReturnValue('PEM_KEY'),
    } as unknown as ConfigService<EnvironmentVariables, true>;
    identityResolver = {
      resolvePersonalContext: vi.fn(),
    } as unknown as IdentityResolverService;
    guard = new ClerkAuthGuard(reflector, config, identityResolver);
  });

  it('allows @Public() routes without verifying a token', async () => {
    reflector = createReflector({ isPublic: true });
    guard = new ClerkAuthGuard(reflector, config, identityResolver);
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

  it('allows valid tokens and attaches userId-only auth when tenant is not required', async () => {
    vi.mocked(verifyToken).mockResolvedValue({ sub: 'user_1' } as never);
    const { context, request } = createContext({
      authorization: 'Bearer good',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request).toHaveProperty('auth', { userId: 'user_1' });
    expect(verifyToken).toHaveBeenCalledWith('good', { jwtKey: 'PEM_KEY' });
    expect(identityResolver.resolvePersonalContext).not.toHaveBeenCalled();
  });

  it('resolves and attaches the full AuthContext when @RequiresTenant() is set', async () => {
    reflector = createReflector({ requiresTenant: true });
    guard = new ClerkAuthGuard(reflector, config, identityResolver);
    vi.mocked(verifyToken).mockResolvedValue({ sub: 'user_1' } as never);
    const authContext = {
      tenantId: 'tenant_1',
      userId: 'user_1',
      role: 'owner' as const,
    };
    vi.mocked(identityResolver.resolvePersonalContext).mockResolvedValue(
      authContext,
    );
    const { context, request } = createContext({
      authorization: 'Bearer good',
    });

    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request).toHaveProperty('auth', authContext);
    expect(identityResolver.resolvePersonalContext).toHaveBeenCalledWith(
      'user_1',
    );
  });
});
