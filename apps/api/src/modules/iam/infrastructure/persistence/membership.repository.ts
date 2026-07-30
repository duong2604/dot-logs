import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import {
  DATABASE_CONNECTION,
  type Database,
} from '../../../../database/database.module';
import { Membership } from '../../domain/membership.entity';
import type { MembershipRepository } from '../../domain/ports/membership-repository.port';
import { memberships } from './schema';

@Injectable()
export class MembershipDrizzleRepository implements MembershipRepository {
  constructor(@Inject(DATABASE_CONNECTION) private readonly db: Database) {}

  async findByUserId(userId: string): Promise<Membership | null> {
    const [row] = await this.db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, userId))
      .limit(1);

    return row
      ? Membership.reconstitute(
          row.tenantId,
          row.userId,
          row.role,
          row.createdAt,
        )
      : null;
  }
}
