import { Module } from '@nestjs/common';
import { MEMBERSHIP_REPOSITORY } from './domain/ports/membership-repository.port';
import { TENANT_REPOSITORY } from './domain/ports/tenant-repository.port';
import { MembershipDrizzleRepository } from './infrastructure/persistence/membership.drizzle-repository';
import { TenantDrizzleRepository } from './infrastructure/persistence/tenant.drizzle-repository';

@Module({
  providers: [
    { provide: TENANT_REPOSITORY, useClass: TenantDrizzleRepository },
    { provide: MEMBERSHIP_REPOSITORY, useClass: MembershipDrizzleRepository },
  ],
  exports: [TENANT_REPOSITORY, MEMBERSHIP_REPOSITORY],
})
export class IamModule {}
