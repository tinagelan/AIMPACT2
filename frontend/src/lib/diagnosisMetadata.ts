import "server-only";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getOwnedDiagnosis } from "./diagnosis";

/**
 * Like `pageTitle`, for pages of one diagnosis: when the diagnosis doesn't exist
 * (deleted, or not the user's), the page shows the 404 page, so the browser tab
 * says "page not found" too instead of the page's usual title.
 */
export function diagnosisTitle(namespace: string, key: string) {
  return async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
    const { locale, id } = await params;
    const owned = await getOwnedDiagnosis(id);
    if (!owned) {
      const t = await getTranslations({ locale, namespace: "notFound" });
      return { title: t("title") };
    }
    const t = await getTranslations({ locale, namespace: namespace as never });
    return { title: t(key as never) };
  };
}
