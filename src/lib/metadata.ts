import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/**
 * Builds a `generateMetadata` that gives the page a descriptive, localized
 * <title> (WCAG 2.4.2). The layout's template appends the app name.
 */
export function pageTitle(namespace: string, key: string) {
  return async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: namespace as never });
    return { title: t(key as never) };
  };
}
