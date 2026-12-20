import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { getAuth } from "./lib/neonAuth";

const intl = createMiddleware(routing);
const localePrefixes = routing.locales.map((l) => `/${l}`);

let authMiddleware: ((req: NextRequest) => Promise<Response>) | undefined;

/**
 * 1. Neon Auth: refreshes the session cookie and completes the Google OAuth
 *    exchange. Pages enforce sign-in themselves (currentUser + redirect), so
 *    every localized page is listed as public here.
 * 2. next-intl: locale detection and routing.
 */
export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const localized = localePrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!localized) return intl(req); // next-intl redirects to a localized path first

  authMiddleware ??= getAuth().middleware({ loginUrl: `/${routing.defaultLocale}/login`, publicRoutes: ["/", ...localePrefixes] });
  const authRes = await authMiddleware(req);
  if (authRes.headers.has("location")) return authRes; // OAuth exchange redirect

  const res = intl(req);
  for (const cookie of authRes.headers.getSetCookie()) res.headers.append("set-cookie", cookie);
  return res;
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
