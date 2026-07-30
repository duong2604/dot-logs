import { Membership } from '../membership';

export const MEMBERSHIP_REPOSITORY = 'iam.MembershipRepository';

export interface MembershipRepository {
  findByUserId(userId: string): Promise<Membership | null>;
}
