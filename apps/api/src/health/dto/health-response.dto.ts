import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ enum: ['ok', 'error', 'degraded'], example: 'ok' })
  status: 'ok' | 'error' | 'degraded' = 'ok';
}
