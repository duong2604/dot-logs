import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CachePort } from '../../../platform/cache/cache.port';
import { Membership } from '../domain/membership.entity';
import type { MembershipRepository } from '../domain/ports/membership-repository.port';
import type { TenantRepository } from '../domain/ports/tenant-repository.port';
import { Tenant } from '../domain/tenant.entity';
import { IdentityResolverService } from './identity-resolver.service';

describe('IdentityResolverService', () => {
  let membershipRepo: MembershipRepository;
  let tenantRepo: TenantRepository;
  let cache: CachePort;
  let resolver: IdentityResolverService;

  beforeEach(() => {
    membershipRepo = { findByUserId: vi.fn() };
    tenantRepo = {
      findByUserId: vi.fn(),
      createPersonalTenantWithOwner: vi.fn(),
    };
    cache = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn(),
      del: vi.fn(),
    };
    resolver = new IdentityResolverService(membershipRepo, tenantRepo, cache);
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

  describe('cache-aside', () => {
    it('returns the cached context on a hit and never queries the DB', async () => {
      vi.mocked(cache.get).mockResolvedValue({
        tenantId: 'tenant_5',
        role: 'owner',
      });

      await expect(resolver.resolvePersonalContext('user_5')).resolves.toEqual({
        tenantId: 'tenant_5',
        userId: 'user_5',
        role: 'owner',
      });
      expect(cache.get).toHaveBeenCalledWith('iam:auth:user_5');
      expect(membershipRepo.findByUserId).not.toHaveBeenCalled();
    });

    it('caches the payload after resolving an existing membership on a miss', async () => {
      vi.mocked(membershipRepo.findByUserId).mockResolvedValue(
        Membership.createOwner('tenant_6', 'user_6'),
      );

      await resolver.resolvePersonalContext('user_6');

      expect(cache.set).toHaveBeenCalledWith(
        'iam:auth:user_6',
        { tenantId: 'tenant_6', role: 'owner' },
        300,
      );
    });

    it('caches the payload after provisioning a personal tenant on first auth', async () => {
      vi.mocked(membershipRepo.findByUserId).mockResolvedValue(null);
      vi.mocked(tenantRepo.createPersonalTenantWithOwner).mockResolvedValue(
        Tenant.createPersonal('tenant_7'),
      );

      await resolver.resolvePersonalContext('user_7');

      expect(cache.set).toHaveBeenCalledWith(
        'iam:auth:user_7',
        { tenantId: 'tenant_7', role: 'owner' },
        300,
      );
    });

    it('still resolves via the DB when the cache degrades to a miss', async () => {
      vi.mocked(cache.get).mockResolvedValue(null);
      vi.mocked(membershipRepo.findByUserId).mockResolvedValue(
        Membership.createOwner('tenant_8', 'user_8'),
      );

      await expect(resolver.resolvePersonalContext('user_8')).resolves.toEqual({
        tenantId: 'tenant_8',
        userId: 'user_8',
        role: 'owner',
      });
    });
  });
});
