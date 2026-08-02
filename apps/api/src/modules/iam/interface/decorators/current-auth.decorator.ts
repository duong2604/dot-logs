import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthContext } from '../../application/auth-context';
import type { AuthedRequest } from '../guards/clerk-auth.guard';

/**
 * Only valid on routes also decorated with @RequiresTenant() — that's what
 * makes the guard resolve the full AuthContext instead of a userId-only stub.
 */
export const CurrentAuth = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthContext => {
    const request = ctx.switchToHttp().getRequest<AuthedRequest>();
    return request.auth as AuthContext;
  },
);
