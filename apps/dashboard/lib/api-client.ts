'use client';

import { useAuth } from '@clerk/nextjs';
import { useCallback } from 'react';

import { env } from '../env';

/** Client Components — fetches a fresh Clerk token per call, never caches it. */
export function useApiClient() {
  const { getToken } = useAuth();

  return useCallback(
    async (path: string, init?: RequestInit) => {
      const token = await getToken();
      const headers = new Headers(init?.headers);
      if (token) headers.set('Authorization', `Bearer ${token}`);

      return fetch(`${env.NEXT_PUBLIC_SERVER_URI}${path}`, {
        ...init,
        headers,
      });
    },
    [getToken],
  );
}
