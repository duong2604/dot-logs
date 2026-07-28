import type { components } from '../generated/api-types';

type HealthResponseDto = components['schemas']['HealthResponseDto'];

export interface HealthViewModel {
  isHealthy: boolean;
  label: string;
}

export function toHealthViewModel(dto: HealthResponseDto): HealthViewModel {
  return {
    isHealthy: dto.status === 'ok',
    label: dto.status === 'ok' ? 'API is healthy' : 'API is unhealthy',
  };
}
