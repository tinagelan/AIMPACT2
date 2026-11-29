import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function Footer() {
  const t = await getTranslations("common");
  return (
    <footer className="no-print border-t border-line bg-surface">
      <nav aria-label={t("footerNav")} className="mx-auto flex max-w-6xl flex-wrap gap-4 px-4 py-4 text-sm">
        <Link href="/accessibility" className="text-muted underline hover:text-ink">
          {t("accessibility")}
        </Link>
      </nav>
    </footer>
  );
}
