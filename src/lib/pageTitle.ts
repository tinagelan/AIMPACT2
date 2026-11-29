import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/**
 * Per-page <title> (WCAG 2.4.2). The layout's template adds "| AImpact".
 * Usage: `export const generateMetadata = pageTitle("dashboard", "title");`
 */
export function pageTitle(namespace: string, key: string) {
  return async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace });
    return { title: t(key as never) };
  };
}
