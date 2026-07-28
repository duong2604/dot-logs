import type { LogLevel, LogRow } from './mock-data';

export type TimeRange = '1h' | '24h' | '7d' | 'all';

export interface LogFiltersState {
  level: LogLevel | 'all';
  search: string;
  timeRange: TimeRange;
}

export const defaultLogFilters: LogFiltersState = {
  level: 'all',
  search: '',
  timeRange: 'all',
};

const TIME_RANGE_MS: Record<TimeRange, number | null> = {
  '1h': 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  all: null,
};

export function filterLogs(logs: LogRow[], filters: LogFiltersState): LogRow[] {
  const query = filters.search.trim().toLowerCase();
  const windowMs = TIME_RANGE_MS[filters.timeRange];
  const cutoff = windowMs !== null ? Date.now() - windowMs : null;

  return logs.filter((log) => {
    if (filters.level !== 'all' && log.level !== filters.level) return false;
    if (cutoff !== null && new Date(log.timestamp).getTime() < cutoff)
      return false;
    if (
      query &&
      !log.message.toLowerCase().includes(query) &&
      !log.source.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });
}
