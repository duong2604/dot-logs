import { SetMetadata } from '@nestjs/common';

export const REQUIRES_TENANT_KEY = 'requiresTenant';
export const RequiresTenant = () => SetMetadata(REQUIRES_TENANT_KEY, true);
