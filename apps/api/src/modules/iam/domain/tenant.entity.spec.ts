import { describe, expect, it } from 'vitest';
import { Tenant } from './tenant.entity';

describe('Tenant', () => {
  it('createPersonal produces a personal tenant', () => {
    const tenant = Tenant.createPersonal('tenant-1');

    expect(tenant.id).toBe('tenant-1');
    expect(tenant.kind).toBe('personal');
    expect(tenant.isPersonal()).toBe(true);
  });

  it('reconstitute preserves the stored kind', () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const tenant = Tenant.reconstitute('tenant-2', 'organization', createdAt);

    expect(tenant.isPersonal()).toBe(false);
    expect(tenant.createdAt).toBe(createdAt);
  });
});
