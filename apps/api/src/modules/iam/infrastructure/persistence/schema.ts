import {
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const tenantKindEnum = pgEnum('tenant_kind', [
  'personal',
  'organization',
]);

export const tenants = pgTable('tenants', {
  id: text('id').primaryKey(),
  kind: tenantKindEnum('kind').notNull().default('personal'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const memberships = pgTable(
  'memberships',
  {
    tenantId: text('tenant_id')
      .notNull()
      .references(() => tenants.id),
    userId: text('user_id').notNull(),
    role: text('role', { enum: ['owner'] })
      .notNull()
      .default('owner'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.tenantId, table.userId] }),
    index('memberships_user_id_idx').on(table.userId),
  ],
);
