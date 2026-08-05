import { Global, Module } from '@nestjs/common';
import { RedisModule } from '../../redis/redis.module';
import { CACHE_PORT } from './cache.port';
import { RedisCacheAdapter } from './redis-cache.adapter';

@Global()
@Module({
  imports: [RedisModule],
  providers: [{ provide: CACHE_PORT, useClass: RedisCacheAdapter }],
  exports: [CACHE_PORT],
})
export class CacheModule {}
