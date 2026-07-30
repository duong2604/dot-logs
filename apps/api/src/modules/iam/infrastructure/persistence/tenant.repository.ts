import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import {
  DATABASE_CONNECTION,
  type Database,
} from '../../../../database/database.module';
import type { TenantRepository } from '../../domain/ports/tenant-repository.port';
import { Tenant } from '../../domain/tenant.entity';
import { memberships, tenants } from './schema';

@Injectable()
export class TenantDrizzleRepository implements TenantRepository {
  constructor(@Inject(DATABASE_CONNECTION) private readonly db: Database) {}

  async findByUserId(userId: string): Promise<Tenant | null> {
    const [row] = await this.db
      .select({
        id: tenants.id,
        kind: tenants.kind,
        createdAt: tenants.createdAt,
      })
      .from(tenants)
      .innerJoin(memberships, eq(memberships.tenantId, tenants.id))
      .where(eq(memberships.userId, userId))
      .limit(1);

    return row ? Tenant.reconstitute(row.id, row.kind, row.createdAt) : null;
  }

  async createPersonalTenantWithOwner(userId: string): Promise<Tenant> {
    const existing = await this.findByUserId(userId);
    if (existing) {
      return existing;
    }

    const tenant = Tenant.createPersonal(randomUUID());

    // TODO: idempotency is check-then-insert, so two concurrent first
    // requests for the same brand-new user could each create a personal
    // tenant. Upgrade path if that's ever observed: a partial unique index
    // on memberships.user_id scoped to personal tenants, or SELECT ... FOR
    // UPDATE around the check.
    await this.db.transaction(async (tx) => {
      await tx.insert(tenants).values({
        id: tenant.id,
        kind: tenant.kind,
        createdAt: tenant.createdAt,
      });
      await tx.insert(memberships).values({
        tenantId: tenant.id,
        userId,
        role: 'owner',
      });
    });

    return tenant;
  }
}
