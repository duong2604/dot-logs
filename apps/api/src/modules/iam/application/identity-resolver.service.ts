import { Inject, Injectable } from '@nestjs/common';
import { CACHE_PORT, type CachePort } from '../../../platform/cache/cache.port';
import type { MembershipRole } from '../domain/membership.entity';
import {
  MEMBERSHIP_REPOSITORY,
  type MembershipRepository,
} from '../domain/ports/membership-repository.port';
import {
  TENANT_REPOSITORY,
  type TenantRepository,
} from '../domain/ports/tenant-repository.port';
import type { AuthContext } from './auth-context';

const AUTH_CONTEXT_CACHE_TTL_SECONDS = 300;

@Injectable()
export class IdentityResolverService {
  constructor(
    @Inject(MEMBERSHIP_REPOSITORY)
    private readonly membershipRepo: MembershipRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepo: TenantRepository,
    @Inject(CACHE_PORT)
    private readonly cache: CachePort,
  ) {}

  async resolvePersonalContext(userId: string): Promise<AuthContext> {
    const cacheKey = `iam:auth:${userId}`;
    const cached = await this.cache.get<{
      tenantId: string;
      role: MembershipRole;
    }>(cacheKey);
    if (cached) {
      return { ...cached, userId };
    }

    const membership = await this.membershipRepo.findByUserId(userId);
    if (membership) {
      return this.cacheAndReturn(
        cacheKey,
        userId,
        membership.tenantId,
        membership.role,
      );
    }

    try {
      const tenant =
        await this.tenantRepo.createPersonalTenantWithOwner(userId);
      return this.cacheAndReturn(cacheKey, userId, tenant.id, 'owner');
    } catch (err) {
      const retried = await this.membershipRepo.findByUserId(userId);
      if (retried) {
        return this.cacheAndReturn(
          cacheKey,
          userId,
          retried.tenantId,
          retried.role,
        );
      }
      throw err;
    }
  }

  private async cacheAndReturn(
    cacheKey: string,
    userId: string,
    tenantId: string,
    role: MembershipRole,
  ): Promise<AuthContext> {
    await this.cache.set(
      cacheKey,
      { tenantId, role },
      AUTH_CONTEXT_CACHE_TTL_SECONDS,
    );
    return { tenantId, userId, role };
  }
}
