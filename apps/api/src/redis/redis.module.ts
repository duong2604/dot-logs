import { Inject, Logger, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { EnvironmentVariables } from '../config/environment-variables';

export const REDIS_CONNECTION = 'REDIS_CONNECTION';

// Consumers outside redis/ and platform/cache/ type against this alias, never
// `ioredis` directly (mirrors database.module.ts's `Database` type export) —
// keeps the ioredis import boundary enforced by depcruise's ioredis-boundary rule.
export type RedisClient = Redis;

const logger = new Logger('RedisModule');

// Node's dual-stack (IPv4+IPv6) connect attempts surface a plain "AggregateError" with
// an empty top-level .message on ECONNREFUSED — the real detail is in .errors.
function describeRedisError(err: Error): string {
  if (err instanceof AggregateError) {
    return err.errors.map((e: Error) => e.message).join('; ');
  }
  return err.message;
}

// Not @Global — REDIS_CONNECTION is a low-level detail. The only sanctioned
// consumers are HealthController (readiness) and platform/cache's
// RedisCacheAdapter, both of which import this module explicitly.
@Module({
  providers: [
    {
      provide: REDIS_CONNECTION,
      inject: [ConfigService],
      useFactory: (
        config: ConfigService<EnvironmentVariables, true>,
      ): Redis => {
        const client = new Redis(config.get('REDIS_URL'), {
          lazyConnect: true,
          maxRetriesPerRequest: 1,
        });
        client.on('error', (err: Error) =>
          logger.warn(`Redis connection error: ${describeRedisError(err)}`),
        );
        return client;
      },
    },
  ],
  exports: [REDIS_CONNECTION],
})
export class RedisModule implements OnModuleDestroy {
  constructor(@Inject(REDIS_CONNECTION) private readonly client: Redis) {}

  onModuleDestroy() {
    this.client.disconnect();
  }
}
