import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/**
 * Localized 404 for pages under a locale that call notFound() (e.g. a diagnosis that does not
 * exist or belongs to someone else), so it keeps lang/dir, the footer and the accessibility menu.
 */
export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="flex flex-col items-start gap-3 py-8">
      <title>{t("title")}</title>
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("body")}</p>
      <Link href="/" className="rounded-md bg-brand px-4 py-2 font-medium text-brand-ink hover:opacity-90">
        {t("home")}
      </Link>
    </div>
  );
}
