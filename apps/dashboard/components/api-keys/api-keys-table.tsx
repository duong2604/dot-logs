import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@dotlogs/ui';
import { MoreHorizontalIcon } from 'lucide-react';

import { formatDate, formatRelativeTime } from '../../lib/format';
import type { ApiKeyRow } from '../../lib/mock-data';
import { useMounted } from '../../lib/use-mounted';
import { KeyStatusBadge } from './key-status-badge';

export interface ApiKeysTableProps {
  keys: ApiKeyRow[];
  onRequestRevoke: (key: ApiKeyRow) => void;
}

export function ApiKeysTable({ keys, onRequestRevoke }: ApiKeysTableProps) {
  // "Last used" is minute-granularity relative time — the mock data's Date.now() snapshot
  // is taken independently on the server and the client, so it must only render after
  // mount to avoid a hydration mismatch (see lib/use-mounted.ts).
  const mounted = useMounted();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Prefix</TableHead>
          <TableHead>Created</TableHead>
          <TableHead>Last used</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="w-10" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {keys.map((key) => (
          <TableRow key={key.id}>
            <TableCell className="font-medium">{key.name}</TableCell>
            <TableCell className="font-mono text-muted-foreground">
              {key.prefix}…
            </TableCell>
            <TableCell className="text-muted-foreground">
              {formatDate(key.createdAt)}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {key.lastUsedAt
                ? mounted
                  ? formatRelativeTime(key.lastUsedAt)
                  : '—'
                : 'Never'}
            </TableCell>
            <TableCell>
              <KeyStatusBadge status={key.status} />
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Actions for ${key.name}`}
                  >
                    <MoreHorizontalIcon className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={key.status === 'revoked'}
                    onClick={() => onRequestRevoke(key)}
                  >
                    Revoke
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
