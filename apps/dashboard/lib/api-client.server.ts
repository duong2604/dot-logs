import { auth } from '@clerk/nextjs/server';

import { env } from '../env';

/** Server Components, Route Handlers, Server Actions — fetches a fresh Clerk token per call. */
export async function apiFetch(path: string, init?: RequestInit) {
  const { getToken } = await auth();
  const token = await getToken();

  const headers = new Headers(init?.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);

  return fetch(`${env.NEXT_PUBLIC_SERVER_URI}${path}`, { ...init, headers });
}
