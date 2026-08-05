import { Logger } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RedisClient } from '../../redis/redis.module';
import { RedisCacheAdapter } from './redis-cache.adapter';

function createRedis() {
  return {
    get: vi.fn(),
    set: vi.fn(),
    del: vi.fn(),
  } as unknown as RedisClient;
}

describe('RedisCacheAdapter', () => {
  let redis: RedisClient;
  let adapter: RedisCacheAdapter;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    redis = createRedis();
    adapter = new RedisCacheAdapter(redis);
    warn = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
  });

  describe('get', () => {
    it('returns the parsed value on a hit', async () => {
      vi.mocked(redis.get).mockResolvedValue('{"a":1}');

      await expect(adapter.get<{ a: number }>('k')).resolves.toEqual({ a: 1 });
    });

    it('returns null on a genuine miss', async () => {
      vi.mocked(redis.get).mockResolvedValue(null);

      await expect(adapter.get('k')).resolves.toBeNull();
    });

    it('degrades to null and warns when Redis errors', async () => {
      vi.mocked(redis.get).mockRejectedValue(new Error('ECONNREFUSED'));

      await expect(adapter.get('k')).resolves.toBeNull();
      expect(warn).toHaveBeenCalled();
    });

    it('degrades to null and warns on malformed JSON', async () => {
      vi.mocked(redis.get).mockResolvedValue('not-json{');

      await expect(adapter.get('k')).resolves.toBeNull();
      expect(warn).toHaveBeenCalled();
    });
  });

  describe('set', () => {
    it('serializes the value and passes the TTL as an EX arg', async () => {
      vi.mocked(redis.set).mockResolvedValue('OK');

      await adapter.set('k', { a: 1 }, 60);

      expect(redis.set).toHaveBeenCalledWith('k', '{"a":1}', 'EX', 60);
    });

    it('degrades silently (resolves, warns, never throws) when Redis errors', async () => {
      vi.mocked(redis.set).mockRejectedValue(new Error('ECONNREFUSED'));

      await expect(adapter.set('k', { a: 1 }, 60)).resolves.toBeUndefined();
      expect(warn).toHaveBeenCalled();
    });
  });

  describe('del', () => {
    it('deletes the key', async () => {
      vi.mocked(redis.del).mockResolvedValue(1);

      await adapter.del('k');

      expect(redis.del).toHaveBeenCalledWith('k');
    });

    it('degrades silently (resolves, warns, never throws) when Redis errors', async () => {
      vi.mocked(redis.del).mockRejectedValue(new Error('ECONNREFUSED'));

      await expect(adapter.del('k')).resolves.toBeUndefined();
      expect(warn).toHaveBeenCalled();
    });
  });
});
