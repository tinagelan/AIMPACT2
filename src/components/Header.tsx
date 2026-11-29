import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { currentUser, isAdmin } from "@/lib/auth";
import { LanguageSwitch } from "./LanguageSwitch";
import { NavLink } from "./NavLink";

// Current page: white text plus a gold underline, so it isn't marked by colour alone.
const navCls =
  "py-1 hover:text-navy-ink data-[current]:text-navy-ink data-[current]:underline data-[current]:decoration-gold data-[current]:decoration-2 data-[current]:underline-offset-8";

export async function Header() {
  const t = await getTranslations("common");
  const ta = await getTranslations("a11y");
  const user = await currentUser();
  const locale = await getLocale();
  return (
    <header className="on-navy no-print bg-navy text-navy-muted">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-4">
        <Link href="/" dir="ltr" className="font-display text-xl font-bold text-navy-ink">
          {t("appName")}
          <span className="text-gold" aria-hidden>
            .
          </span>
        </Link>
        <nav aria-label={ta("mainNav")} className="flex flex-1 flex-wrap items-center gap-5 text-sm">
          {user && (
            <NavLink href="/app" className={navCls}>
              {t("dashboard")}
            </NavLink>
          )}
          <NavLink href="/pricing" className={navCls}>
            {t("pricing")}
          </NavLink>
          {user && isAdmin(user.email) && (
            <NavLink href="/admin/catalog" className={navCls}>
              {t("admin")}
            </NavLink>
          )}
        </nav>
        <Suspense>
          <LanguageSwitch label={t("language")} />
        </Suspense>
        {user ? (
          <form action={`/api/auth/signout?locale=${locale}`} method="post">
            <button className="text-sm hover:text-navy-ink">{t("signOut")}</button>
          </form>
        ) : (
          <Link href="/login" className="rounded-md bg-gold px-3 py-1.5 text-sm font-medium text-navy hover:opacity-90">
            {t("signIn")}
          </Link>
        )}
      </div>
      {/* Thin champagne rule under the header */}
      <div className="h-px bg-gold/40" aria-hidden />
    </header>
  );
}
