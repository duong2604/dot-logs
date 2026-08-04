import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  server: {},
  client: {
    // Dashboard lives at a different origin — sign-in/sign-up CTAs need an
    // absolute URL, never a relative path (see AUTH-3).
    NEXT_PUBLIC_DASHBOARD_URL: z.string().url(),
  },
  runtimeEnv: {
    NEXT_PUBLIC_DASHBOARD_URL: process.env.NEXT_PUBLIC_DASHBOARD_URL,
  },
  // Escape hatch for `next build` on a clean checkout / CI with no .env present —
  // never set at runtime (next dev / next start always validate for real).
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
