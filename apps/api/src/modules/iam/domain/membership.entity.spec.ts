import { describe, expect, it } from 'vitest';
import { Membership } from './membership.entity';

describe('Membership', () => {
  it('createOwner produces an owner membership', () => {
    const membership = Membership.createOwner('tenant-1', 'user-1');

    expect(membership.tenantId).toBe('tenant-1');
    expect(membership.userId).toBe('user-1');
    expect(membership.role).toBe('owner');
    expect(membership.isOwner()).toBe(true);
  });
});
