'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { ApiKeysTable } from '../../../components/api-keys/api-keys-table';
import { GenerateKeyDialog } from '../../../components/api-keys/generate-key-dialog';
import { RevealSecretDialog } from '../../../components/api-keys/reveal-secret-dialog';
import { RevokeKeyAlert } from '../../../components/api-keys/revoke-key-alert';
import {
  generateMockApiKey,
  initialMockApiKeys,
  type ApiKeyRow,
} from '../../../lib/mock-data';

export default function ApiKeysPage() {
  // Client-side-only state — no persistence, no network. Resets on reload. Real
  // create/list/revoke lands in Phase 6 (`api-keys` context, the flagship bounded
  // context) behind the same shape of interaction proven out here.
  const [keys, setKeys] = useState<ApiKeyRow[]>(initialMockApiKeys);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [keyPendingRevoke, setKeyPendingRevoke] = useState<ApiKeyRow | null>(
    null,
  );

  function handleGenerate(name: string) {
    const { row, secret } = generateMockApiKey(name);
    setKeys((prev) => [row, ...prev]);
    setRevealedSecret(secret);
  }

  function handleConfirmRevoke(id: string) {
    setKeys((prev) =>
      prev.map((key) => (key.id === id ? { ...key, status: 'revoked' } : key)),
    );
    setKeyPendingRevoke(null);
    toast('API key revoked');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">API keys</h1>
          <p className="text-sm text-muted-foreground">
            Keys authenticate log-emitting applications. Secrets are shown once,
            at creation.
          </p>
        </div>
        <GenerateKeyDialog onGenerate={handleGenerate} />
      </div>

      <ApiKeysTable keys={keys} onRequestRevoke={setKeyPendingRevoke} />

      <RevealSecretDialog
        secret={revealedSecret}
        onOpenChange={(open) => !open && setRevealedSecret(null)}
      />
      <RevokeKeyAlert
        keyToRevoke={keyPendingRevoke}
        onOpenChange={(open) => !open && setKeyPendingRevoke(null)}
        onConfirm={handleConfirmRevoke}
      />
    </div>
  );
}
