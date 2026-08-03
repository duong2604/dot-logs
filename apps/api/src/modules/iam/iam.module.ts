import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { IdentityResolverService } from './application/identity-resolver.service';
import { MEMBERSHIP_REPOSITORY } from './domain/ports/membership-repository.port';
import { TENANT_REPOSITORY } from './domain/ports/tenant-repository.port';
import { MembershipDrizzleRepository } from './infrastructure/persistence/membership.repository';
import { TenantDrizzleRepository } from './infrastructure/persistence/tenant.repository';
import { MeController } from './interface/controllers/me.controller';
import { ClerkAuthGuard } from './interface/guards/clerk-auth.guard';

@Module({
  controllers: [MeController],
  providers: [
    { provide: TENANT_REPOSITORY, useClass: TenantDrizzleRepository },
    { provide: MEMBERSHIP_REPOSITORY, useClass: MembershipDrizzleRepository },
    IdentityResolverService,
    { provide: APP_GUARD, useClass: ClerkAuthGuard },
  ],
  exports: [TENANT_REPOSITORY, MEMBERSHIP_REPOSITORY],
})
export class IamModule {}
