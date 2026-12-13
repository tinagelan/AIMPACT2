import "server-only";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { getAuth } from "./neonAuth";

/**
 * Sign-in, sign-up, sessions and auth emails are handled by Neon Auth
 * (see src/lib/neonAuth.ts and the login page). The app keeps its own `User`
 * row for relations (organizations, payments, events); its id is the Neon
 * Auth user id.
 */

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** The Neon Auth session for this request, or null when signed out. */
export const currentSession = cache(async () => {
  try {
    const { data } = await getAuth().getSession();
    return data?.user ? data : null;
  } catch (e) {
    console.error("[auth] getSession failed", e);
    return null;
  }
});

/** The signed-in user's app record (created on first visit), or null. */
export const currentUser = cache(async () => {
  const session = await currentSession();
  if (!session) return null;
  const { id, email, emailVerified } = session.user;
  const normalized = normalizeEmail(email);

  let user = await db.user.findUnique({ where: { id } });
  if (!user) {
    try {
      user = await db.user.create({ data: { id, email: normalized } });
    } catch (e) {
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
      // A row with this email belongs to a deleted Neon Auth account: free the email, then create.
      await db.user.updateMany({ where: { email: normalized, NOT: { id } }, data: { email: `replaced+${id}@invalid` } });
      user = await db.user.upsert({ where: { id }, create: { id, email: normalized }, update: {} });
    }
  } else if (user.email !== normalized) {
    user = await db.user.update({ where: { id }, data: { email: normalized } });
  }
  return { ...user, emailVerified: Boolean(emailVerified) };
});

/**
 * Admins are listed in ADMIN_EMAILS. The email must be verified (Google or an
 * email code), otherwise anyone could sign up with a password using that address.
 */
export function isAdmin(user: { email: string; emailVerified: boolean } | null | undefined): boolean {
  if (!user?.emailVerified) return false;
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map(normalizeEmail).filter(Boolean);
  return admins.includes(normalizeEmail(user.email));
}
