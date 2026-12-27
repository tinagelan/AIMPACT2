import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** Shown inside the site layout (header, footer, fonts) for any unknown address, in the page's language. */
export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 py-16 text-center">
      <p className="font-display text-6xl font-bold text-brand" aria-hidden="true">
        404
      </p>
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      <p className="text-muted">{t("body")}</p>
      <Link href="/" className="mt-2 inline-block rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-ink">
        {t("home")}
      </Link>
    </section>
  );
}
