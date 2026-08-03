import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse } from '@nestjs/swagger';
import type { AuthContext } from '../../application/auth-context';
import { CurrentAuth } from '../decorators/current-auth.decorator';
import { RequiresTenant } from '../decorators/requires-tenant.decorator';
import { MeResponseDto } from '../dto/me-response.dto';

@Controller('me')
export class MeController {
  @Get()
  @RequiresTenant()
  @ApiOkResponse({ type: MeResponseDto })
  me(@CurrentAuth() auth: AuthContext): MeResponseDto {
    return auth;
  }
}
