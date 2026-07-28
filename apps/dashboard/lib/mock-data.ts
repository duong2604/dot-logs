/**
 * FE-owned view-model types + mock data for the static UI shell (Phase 2). There is no
 * data layer yet — these are replaced by types generated from `apps/api/openapi.json`
 * (see `generated/api-types.ts`) once Phases 7–8 land real `api-keys`/`query` endpoints,
 * per ADR-0004 (FE owns FE view models, BE owns BE DTOs).
 */

export interface ApiKeyRow {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  status: 'active' | 'revoked';
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogRow {
  id: string;
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
}

export interface OverviewStats {
  activeApiKeys: number;
  logsToday: number;
  logsThisMonth: number;
  quotaUsedPercent: number;
}

const now = Date.now();
const minutesAgo = (minutes: number) =>
  new Date(now - minutes * 60_000).toISOString();

export const initialMockApiKeys: ApiKeyRow[] = [
  {
    id: 'key_1',
    name: 'production',
    prefix: 'dl_live_4f9a2b',
    createdAt: minutesAgo(60 * 24 * 30),
    lastUsedAt: minutesAgo(4),
    status: 'active',
  },
  {
    id: 'key_2',
    name: 'staging',
    prefix: 'dl_live_9c3e71',
    createdAt: minutesAgo(60 * 24 * 12),
    lastUsedAt: minutesAgo(90),
    status: 'active',
  },
  {
    id: 'key_3',
    name: 'local dev',
    prefix: 'dl_test_1a7d5c',
    createdAt: minutesAgo(60 * 24 * 3),
    lastUsedAt: null,
    status: 'active',
  },
  {
    id: 'key_4',
    name: 'old ci key',
    prefix: 'dl_live_7b0f88',
    createdAt: minutesAgo(60 * 24 * 90),
    lastUsedAt: minutesAgo(60 * 24 * 20),
    status: 'revoked',
  },
];

const sources = [
  'checkout-api',
  'worker-queue',
  'auth-service',
  'cache',
  'billing-cron',
];

const messagesByLevel: Record<LogLevel, string[]> = {
  debug: [
    'cache hit ratio 0.87 over last 5m',
    'lru evicted 12 keys (ttl expired)',
    'connection pool size: 8',
  ],
  info: [
    'payment captured for order #48213',
    'user 8841 signed in',
    'scheduled job send-receipt completed',
  ],
  warn: [
    'retry 2/5 for job send-receipt',
    'response time 820ms exceeds soft budget',
    'queue depth above 500',
  ],
  error: [
    'token verification failed: expired',
    'database connection reset',
    'unhandled rejection in webhook handler',
  ],
};

function buildMockLogs(): LogRow[] {
  const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
  const rows: LogRow[] = [];
  let i = 0;
  for (const level of levels) {
    for (const message of messagesByLevel[level]) {
      for (const source of sources) {
        rows.push({
          id: `log_${i}`,
          timestamp: minutesAgo(i * 7),
          level,
          source,
          message,
        });
        i += 1;
      }
    }
  }
  return rows;
}

export const initialMockLogs: LogRow[] = buildMockLogs();

export const mockOverviewStats: OverviewStats = {
  activeApiKeys: initialMockApiKeys.filter((key) => key.status === 'active')
    .length,
  logsToday: 8_412,
  logsThisMonth: 214_903,
  quotaUsedPercent: 21,
};

function randomHex(length: number): string {
  const bytes = new Uint8Array(length / 2);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
}

/**
 * Client-side-only mock key generation — no HMAC, no server round-trip. Real issuance
 * lands in Phase 6 (`api-keys` context, ADR-0001/ADR-0002); this only proves out the
 * "create → reveal once" interaction on the static UI.
 */
export function generateMockApiKey(name: string): {
  row: ApiKeyRow;
  secret: string;
} {
  const publicId = randomHex(6);
  const secretPart = randomHex(32);
  const row: ApiKeyRow = {
    id: `key_${publicId}`,
    name,
    prefix: `dl_live_${publicId}`,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
    status: 'active',
  };
  return { row, secret: `dl_live_${publicId}_${secretPart}` };
}
