import { verifyToken } from '@clerk/backend';
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { EnvironmentVariables } from '../../../../config/environment-variables';
import type { AuthContext } from '../../application/auth-context';
import { IdentityResolverService } from '../../application/identity-resolver.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRES_TENANT_KEY } from '../decorators/requires-tenant.decorator';

export type AuthedRequest = Request & {
  auth?: { userId: string } | AuthContext;
};

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService<EnvironmentVariables, true>,
    private readonly identityResolver: IdentityResolverService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const token = request.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    if (!token) throw new UnauthorizedException();

    let userId: string;
    try {
      const jwtKey = this.config.get('CLERK_JWT_KEY').replace(/\\n/g, '\n');
      const payload = await verifyToken(token, { jwtKey });
      userId = payload.sub;
    } catch {
      throw new UnauthorizedException();
    }

    const requiresTenant = this.reflector.getAllAndOverride<boolean>(
      REQUIRES_TENANT_KEY,
      [context.getHandler(), context.getClass()],
    );
    request.auth = requiresTenant
      ? await this.identityResolver.resolvePersonalContext(userId)
      : { userId };

    return true;
  }
}
