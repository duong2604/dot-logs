'use client';

import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@dotlogs/ui';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export interface RevealSecretDialogProps {
  secret: string | null;
  onOpenChange: (open: boolean) => void;
}

export function RevealSecretDialog({
  secret,
  onOpenChange,
}: RevealSecretDialogProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!secret) return;
    await navigator.clipboard.writeText(secret);
    setCopied(true);
    toast.success('Secret copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Dialog
      open={secret !== null}
      onOpenChange={(open) => {
        setCopied(false);
        onOpenChange(open);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Your new API key
            <Badge variant="destructive">Shown once</Badge>
          </DialogTitle>
          <DialogDescription>
            Copy this secret now — it won&apos;t be shown again. If you lose it,
            revoke this key and generate a new one.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 p-3">
          <code className="flex-1 overflow-x-auto font-mono text-sm whitespace-nowrap">
            {secret}
          </code>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => void handleCopy()}
          >
            {copied ? (
              <CheckIcon className="size-4" />
            ) : (
              <CopyIcon className="size-4" />
            )}
            <span className="sr-only">Copy secret</span>
          </Button>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
