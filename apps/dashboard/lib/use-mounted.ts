'use client';

import { useEffect, useState } from 'react';

/**
 * Guards client-only rendering (e.g. Date-derived text) against a hydration mismatch —
 * the mock data's timestamps are computed relative to `Date.now()` independently on the
 * server and the client, so relative/absolute time strings can legitimately differ by a
 * few seconds between the two renders. Render a stable placeholder until mounted, then
 * swap in the real value — same pattern as packages/ui's ModeToggle.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
