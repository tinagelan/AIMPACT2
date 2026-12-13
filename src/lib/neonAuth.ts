import { createNeonAuth } from "@neon/auth/next/server";

/**
 * Neon Auth (Managed Better Auth). Users and sessions live in the `neon_auth`
 * schema of the branch's database; this app proxies auth requests through
 * /api/auth/[...path] so session cookies stay first-party.
 *
 * Created lazily so a build without auth env vars doesn't throw at import time.
 */
let instance: ReturnType<typeof createNeonAuth> | undefined;

export function getAuth() {
  if (!instance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl || !secret) throw new Error("NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET must be set");
    instance = createNeonAuth({ baseUrl, cookies: { secret } });
  }
  return instance;
}
