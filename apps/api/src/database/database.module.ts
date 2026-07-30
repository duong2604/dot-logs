import { Pool, neonConfig } from '@neondatabase/serverless';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle, type NeonDatabase } from 'drizzle-orm/neon-serverless';
import ws from 'ws';
import { EnvironmentVariables } from '../config/environment-variables';
import * as schema from './schema';

neonConfig.webSocketConstructor = ws;

export const DATABASE_CONNECTION = Symbol('DATABASE_CONNECTION');

export type Database = NeonDatabase<typeof schema>;

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_CONNECTION,
      inject: [ConfigService],
      useFactory: (
        config: ConfigService<EnvironmentVariables, true>,
      ): Database => {
        const pool = new Pool({ connectionString: config.get('DATABASE_URL') });
        return drizzle(pool, { schema });
      },
    },
  ],
  exports: [DATABASE_CONNECTION],
})
export class DatabaseModule {}
