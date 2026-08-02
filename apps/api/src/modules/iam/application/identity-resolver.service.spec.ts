import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Membership } from '../domain/membership.entity';
import type { MembershipRepository } from '../domain/ports/membership-repository.port';
import type { TenantRepository } from '../domain/ports/tenant-repository.port';
import { Tenant } from '../domain/tenant.entity';
import { IdentityResolverService } from './identity-resolver.service';

describe('IdentityResolverService', () => {
  let membershipRepo: MembershipRepository;
  let tenantRepo: TenantRepository;
  let resolver: IdentityResolverService;

  beforeEach(() => {
    membershipRepo = { findByUserId: vi.fn() };
    tenantRepo = {
      findByUserId: vi.fn(),
      createPersonalTenantWithOwner: vi.fn(),
    };
    resolver = new IdentityResolverService(membershipRepo, tenantRepo);
  });

  it('returns the existing membership without creating a tenant', async () => {
    vi.mocked(membershipRepo.findByUserId).mockResolvedValue(
      Membership.createOwner('tenant_1', 'user_1'),
    );

    await expect(resolver.resolvePersonalContext('user_1')).resolves.toEqual({
      tenantId: 'tenant_1',
      userId: 'user_1',
      role: 'owner',
    });
    expect(tenantRepo.createPersonalTenantWithOwner).not.toHaveBeenCalled();
  });

  it('creates a personal tenant when no membership exists yet', async () => {
    vi.mocked(membershipRepo.findByUserId).mockResolvedValue(null);
    vi.mocked(tenantRepo.createPersonalTenantWithOwner).mockResolvedValue(
      Tenant.createPersonal('tenant_2'),
    );

    await expect(resolver.resolvePersonalContext('user_2')).resolves.toEqual({
      tenantId: 'tenant_2',
      userId: 'user_2',
      role: 'owner',
    });
  });

  it('re-reads the membership if tenant creation loses the concurrent-first-request race', async () => {
    vi.mocked(membershipRepo.findByUserId)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(Membership.createOwner('tenant_3', 'user_3'));
    vi.mocked(tenantRepo.createPersonalTenantWithOwner).mockRejectedValue(
      new Error('conflict'),
    );

    await expect(resolver.resolvePersonalContext('user_3')).resolves.toEqual({
      tenantId: 'tenant_3',
      userId: 'user_3',
      role: 'owner',
    });
  });

  it('rethrows if tenant creation fails and no membership shows up on re-read', async () => {
    vi.mocked(membershipRepo.findByUserId).mockResolvedValue(null);
    const err = new Error('db down');
    vi.mocked(tenantRepo.createPersonalTenantWithOwner).mockRejectedValue(err);

    await expect(resolver.resolvePersonalContext('user_4')).rejects.toBe(err);
  });
});
