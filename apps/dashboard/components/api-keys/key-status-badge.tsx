import { Badge } from '@dotlogs/ui';

import type { ApiKeyRow } from '../../lib/mock-data';

export function KeyStatusBadge({ status }: { status: ApiKeyRow['status'] }) {
  if (status === 'revoked') {
    return <Badge variant="outline">Revoked</Badge>;
  }
  return <Badge variant="success">Active</Badge>;
}
