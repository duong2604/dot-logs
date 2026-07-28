import { Badge } from '@dotlogs/ui';

import type { LogLevel } from '../../lib/mock-data';

const variantByLevel: Record<
  LogLevel,
  'log-debug' | 'log-info' | 'log-warn' | 'log-error'
> = {
  debug: 'log-debug',
  info: 'log-info',
  warn: 'log-warn',
  error: 'log-error',
};

export function LogLevelBadge({ level }: { level: LogLevel }) {
  return (
    <Badge variant={variantByLevel[level]} className="uppercase">
      {level}
    </Badge>
  );
}
