export type TenantKind = 'personal' | 'organization';

export class Tenant {
  private constructor(
    public readonly id: string,
    public readonly kind: TenantKind,
    public readonly createdAt: Date,
  ) {}

  static createPersonal(id: string): Tenant {
    return new Tenant(id, 'personal', new Date());
  }

  static reconstitute(id: string, kind: TenantKind, createdAt: Date): Tenant {
    return new Tenant(id, kind, createdAt);
  }

  isPersonal(): boolean {
    return this.kind === 'personal';
  }
}
