import { Inject, Injectable } from '@nestjs/common';
import {
  MEMBERSHIP_REPOSITORY,
  type MembershipRepository,
} from '../domain/ports/membership-repository.port';
import {
  TENANT_REPOSITORY,
  type TenantRepository,
} from '../domain/ports/tenant-repository.port';
import type { AuthContext } from './auth-context';

@Injectable()
export class IdentityResolverService {
  constructor(
    @Inject(MEMBERSHIP_REPOSITORY)
    private readonly membershipRepo: MembershipRepository,
    @Inject(TENANT_REPOSITORY)
    private readonly tenantRepo: TenantRepository,
  ) {}

  async resolvePersonalContext(userId: string): Promise<AuthContext> {
    const membership = await this.membershipRepo.findByUserId(userId);
    if (membership) {
      return { tenantId: membership.tenantId, userId, role: membership.role };
    }

    try {
      const tenant =
        await this.tenantRepo.createPersonalTenantWithOwner(userId);
      return { tenantId: tenant.id, userId, role: 'owner' };
    } catch (err) {
      const retried = await this.membershipRepo.findByUserId(userId);
      if (retried) {
        return { tenantId: retried.tenantId, userId, role: retried.role };
      }
      throw err;
    }
  }
}
