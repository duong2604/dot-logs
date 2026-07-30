import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Tenant } from './tenant';

test('Tenant.createPersonal produces a personal tenant', () => {
  const tenant = Tenant.createPersonal('tenant-1');

  assert.equal(tenant.id, 'tenant-1');
  assert.equal(tenant.kind, 'personal');
  assert.equal(tenant.isPersonal(), true);
});

test('Tenant.reconstitute preserves the stored kind', () => {
  const createdAt = new Date('2026-01-01T00:00:00.000Z');
  const tenant = Tenant.reconstitute('tenant-2', 'organization', createdAt);

  assert.equal(tenant.isPersonal(), false);
  assert.equal(tenant.createdAt, createdAt);
});
