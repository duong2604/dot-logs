import { Membership } from '../membership';

export const MEMBERSHIP_REPOSITORY = Symbol('MEMBERSHIP_REPOSITORY');

export interface MembershipRepository {
  findByUserId(userId: string): Promise<Membership | null>;
}
