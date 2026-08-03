'use client';

// Temporary AUTH-6 debug card — proves browser -> guard -> tenant resolve/provision -> DB -> UI
// end-to-end. Remove or relocate before sprint close.

import { Card, CardContent, CardHeader, CardTitle } from '@dotlogs/ui';
import { useEffect, useState } from 'react';

import { useApiClient } from '../../lib/api-client';

type MeResponse = { tenantId: string; userId: string; role: string };

export function AuthDebugCard() {
  const apiFetch = useApiClient();
  const [me, setMe] = useState<MeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    apiFetch('/me')
      .then(async (res) => {
        if (!res.ok) throw new Error(`GET /me failed: ${res.status}`);
        return (await res.json()) as MeResponse;
      })
      .then((data) => {
        if (!cancelled) setMe(data);
      })
      .catch((err: unknown) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : 'Unknown error');
      });

    return () => {
      cancelled = true;
    };
  }, [apiFetch]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          AUTH-6 debug: GET /me
        </CardTitle>
      </CardHeader>
      <CardContent className="font-mono text-sm">
        {error && <p className="text-destructive">{error}</p>}
        {!error && !me && <p className="text-muted-foreground">Loading...</p>}
        {me && (
          <dl className="space-y-1">
            <div>tenantId: {me.tenantId}</div>
            <div>userId: {me.userId}</div>
            <div>role: {me.role}</div>
          </dl>
        )}
      </CardContent>
    </Card>
  );
}
