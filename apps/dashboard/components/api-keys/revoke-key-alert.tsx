'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@dotlogs/ui';

import type { ApiKeyRow } from '../../lib/mock-data';

export interface RevokeKeyAlertProps {
  keyToRevoke: ApiKeyRow | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => void;
}

export function RevokeKeyAlert({
  keyToRevoke,
  onOpenChange,
  onConfirm,
}: RevokeKeyAlertProps) {
  return (
    <AlertDialog open={keyToRevoke !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Revoke &ldquo;{keyToRevoke?.name}&rdquo;?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Any application using this key will immediately lose the ability to
            send logs. This can&apos;t be undone — you&apos;ll need to generate
            a new key.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => keyToRevoke && onConfirm(keyToRevoke.id)}
          >
            Revoke key
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
