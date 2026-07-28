import {
  Button,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@dotlogs/ui';
import { SearchXIcon } from 'lucide-react';

import { formatDate, formatTime } from '../../lib/format';
import type { LogRow } from '../../lib/mock-data';
import { useMounted } from '../../lib/use-mounted';
import { LogLevelBadge } from './log-level-badge';

export interface LogsTableProps {
  logs: LogRow[];
  onClearFilters: () => void;
}

export function LogsTable({ logs, onClearFilters }: LogsTableProps) {
  // Timestamps render to second-level granularity — the mock data's Date.now() snapshot
  // is taken independently on the server and the client, so it must only render after
  // mount to avoid a hydration mismatch (see lib/use-mounted.ts).
  const mounted = useMounted();

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title="No logs match your filters"
        description="Try a different level, search term, or time range."
        action={
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-40">Time</TableHead>
          <TableHead className="w-24">Level</TableHead>
          <TableHead className="w-40">Source</TableHead>
          <TableHead>Message</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {logs.map((log) => (
          <TableRow key={log.id}>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {mounted
                ? `${formatDate(log.timestamp)} ${formatTime(log.timestamp)}`
                : '—'}
            </TableCell>
            <TableCell>
              <LogLevelBadge level={log.level} />
            </TableCell>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {log.source}
            </TableCell>
            <TableCell className="font-mono text-sm">{log.message}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
