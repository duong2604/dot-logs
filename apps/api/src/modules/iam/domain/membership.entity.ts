export type MembershipRole = 'owner';

export class Membership {
  private constructor(
    public readonly tenantId: string,
    public readonly userId: string,
    public readonly role: MembershipRole,
    public readonly createdAt: Date,
  ) {}

  static createOwner(tenantId: string, userId: string): Membership {
    return new Membership(tenantId, userId, 'owner', new Date());
  }

  static reconstitute(
    tenantId: string,
    userId: string,
    role: MembershipRole,
    createdAt: Date,
  ): Membership {
    return new Membership(tenantId, userId, role, createdAt);
  }

  isOwner(): boolean {
    return this.role === 'owner';
  }
}
