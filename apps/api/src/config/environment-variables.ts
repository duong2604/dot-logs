import { plainToInstance } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUrl,
  Max,
  Min,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsInt()
  @Min(0)
  @Max(65535)
  PORT: number = 4000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL!: string;

  @IsString()
  @IsNotEmpty()
  CLERK_SECRET_KEY!: string;

  // PEM public key, stored with literal \n escapes on a single .env line;
  // consumers (AUTH-4) must .replace(/\\n/g, '\n') before use.
  @IsString()
  @IsNotEmpty()
  CLERK_JWT_KEY!: string;

  // Origin allowed to call this API via CORS — the dashboard app.
  @IsString()
  @IsNotEmpty()
  DASHBOARD_ORIGIN: string = 'http://localhost:3000';

  // Self-hosted Redis (ADR-0003). require_tld: false so `redis://localhost:6379`
  // validates; require_protocol: true is load-bearing — without it, validator.js's
  // isURL treats any bare word (e.g. "not-a-url") as a valid hostname-only "URL".
  @IsUrl({
    protocols: ['redis', 'rediss'],
    require_tld: false,
    require_protocol: true,
  })
  REDIS_URL!: string;
}

export function validate(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(`Invalid environment variables:\n${errors.toString()}`);
  }

  return validated;
}
