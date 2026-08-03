import { ApiProperty } from '@nestjs/swagger';
import type { MembershipRole } from '../../domain/membership.entity';

export class MeResponseDto {
  @ApiProperty({ type: String, example: 'tenant_01H...' })
  tenantId!: string;

  @ApiProperty({ type: String, example: 'user_01H...' })
  userId!: string;

  @ApiProperty({ enum: ['owner'], example: 'owner' })
  role!: MembershipRole;
}
