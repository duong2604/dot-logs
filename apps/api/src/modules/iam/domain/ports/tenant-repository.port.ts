import { Tenant } from '../tenant';

export const TENANT_REPOSITORY = 'iam.TenantRepository';

export interface TenantRepository {
  findByUserId(userId: string): Promise<Tenant | null>;
  createPersonalTenantWithOwner(userId: string): Promise<Tenant>;
}
