import { createEnv } from '@t3-oss/env-nextjs';

// No env vars needed yet — this establishes the per-app validation convention
// (ADR-0005). Add server/client schemas here as landing gains real dependencies
// (e.g. an API base URL, analytics keys).
export const env = createEnv({
  server: {},
  client: {},
  runtimeEnv: {},
  // Escape hatch for `next build` on a clean checkout / CI with no .env present —
  // never set at runtime (next dev / next start always validate for real).
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
