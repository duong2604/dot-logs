import {
  Controller,
  Get,
  Inject,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse } from '@nestjs/swagger';
import { sql } from 'drizzle-orm';
import type Redis from 'ioredis';
import {
  DATABASE_CONNECTION,
  type Database,
} from '../database/database.module';
import { Public } from '../modules/iam/interface/decorators/public.decorator';
import { REDIS_CONNECTION } from '../redis/redis.module';
import { HealthResponseDto } from './dto/health-response.dto';

@Public()
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    @Inject(DATABASE_CONNECTION) private readonly db: Database,
    @Inject(REDIS_CONNECTION) private readonly redis: Redis,
  ) {}

  @Get()
  @ApiOkResponse({ type: HealthResponseDto })
  check(): HealthResponseDto {
    return { status: 'ok' };
  }

  @Get('db')
  @ApiOkResponse({ type: HealthResponseDto })
  @ApiServiceUnavailableResponse({ type: HealthResponseDto })
  async checkDb(): Promise<HealthResponseDto> {
    try {
      await this.db.execute(sql`select 1`);
      return { status: 'ok' };
    } catch {
      throw new ServiceUnavailableException({ status: 'error' });
    }
  }

  @Get('redis')
  @ApiOkResponse({ type: HealthResponseDto })
  async checkRedis(): Promise<HealthResponseDto> {
    try {
      await this.redis.ping();
      return { status: 'ok' };
    } catch (err) {
      // Redis is not a boot-time SPOF (ADR-0003) — unreachable reports degraded (200),
      // never a 503, so it doesn't flip infra health checks to unhealthy.
      this.logger.warn(`Redis unreachable: ${(err as Error).message}`);
      return { status: 'degraded' };
    }
  }
}
