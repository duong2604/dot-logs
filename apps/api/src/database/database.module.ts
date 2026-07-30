import { Pool, neonConfig } from '@neondatabase/serverless';
import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle, type NeonDatabase } from 'drizzle-orm/neon-serverless';
import ws from 'ws';
import { EnvironmentVariables } from '../config/environment-variables';
import * as schema from './schema';

neonConfig.webSocketConstructor = ws;

export const DATABASE_CONNECTION = 'DATABASE_CONNECTION';
const DATABASE_POOL = 'DATABASE_POOL';

export type Database = NeonDatabase<typeof schema>;

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>): Pool =>
        new Pool({ connectionString: config.get('DATABASE_URL') }),
    },
    {
      provide: DATABASE_CONNECTION,
      inject: [DATABASE_POOL],
      useFactory: (pool: Pool): Database => drizzle(pool, { schema }),
    },
  ],
  exports: [DATABASE_CONNECTION],
})
export class DatabaseModule implements OnModuleDestroy {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  onModuleDestroy() {
    return this.pool.end();
  }
}
