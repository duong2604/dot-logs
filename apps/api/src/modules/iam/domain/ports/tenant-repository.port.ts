import { Tenant } from '../tenant';

export const TENANT_REPOSITORY = 'TENANT_REPOSITORY';

export interface TenantRepository {
  findByUserId(userId: string): Promise<Tenant | null>;
  createPersonalTenantWithOwner(userId: string): Promise<Tenant>;
}
