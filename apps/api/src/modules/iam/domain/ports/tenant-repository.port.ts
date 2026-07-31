import { Tenant } from '../tenant.entity';

export const TENANT_REPOSITORY = 'iam.TenantRepository';

export interface TenantRepository {
  findByUserId(userId: string): Promise<Tenant | null>;
  createPersonalTenantWithOwner(userId: string): Promise<Tenant>;
}
