export const CACHE_PORT = 'platform.CachePort';

// A Redis outage must never surface as a caller-visible error (ADR-0003, no
// boot-time/runtime SPOF): get() degrades to a miss, set()/del() are best-effort.
// See RedisCacheAdapter for the degrade behaviour.
export interface CachePort {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
}
