import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

export const env = createEnv({
  client: {
    NEXT_PUBLIC_SERVER_URI: z.string().url(),
  },
  runtimeEnv: {
    NEXT_PUBLIC_SERVER_URI: process.env.NEXT_PUBLIC_SERVER_URI,
  },
  // Escape hatch for `next build` on a clean checkout / CI with no .env present —
  // never set at runtime (next dev / next start always validate for real).
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
