import type { MembershipRole } from '../domain/membership.entity';

export interface AuthContext {
  tenantId: string;
  userId: string;
  role: MembershipRole;
}
