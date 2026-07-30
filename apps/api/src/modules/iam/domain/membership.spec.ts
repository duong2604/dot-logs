import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Membership } from './membership';

test('Membership.createOwner produces an owner membership', () => {
  const membership = Membership.createOwner('tenant-1', 'user-1');

  assert.equal(membership.tenantId, 'tenant-1');
  assert.equal(membership.userId, 'user-1');
  assert.equal(membership.role, 'owner');
  assert.equal(membership.isOwner(), true);
});
