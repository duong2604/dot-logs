import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validate } from './config/environment-variables';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health/health.controller';
import { IamModule } from './modules/iam/iam.module';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
    DatabaseModule,
    RedisModule,
    IamModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
