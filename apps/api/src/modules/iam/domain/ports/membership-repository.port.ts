import { Membership } from '../membership.entity';

export const MEMBERSHIP_REPOSITORY = 'iam.MembershipRepository';

export interface MembershipRepository {
  findByUserId(userId: string): Promise<Membership | null>;
}
