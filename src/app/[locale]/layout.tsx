import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";
import { Header } from "@/components/Header";
import { Link } from "@/i18n/navigation";
import { isRtl, routing } from "@/i18n/routing";
import { A11Y_BOOT_SCRIPT } from "@/lib/a11ySettings";
import "../globals.css";

const heebo = Heebo({ subsets: ["hebrew", "latin"], variable: "--font-heebo" });

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "common" });
  return {
    title: { template: `%s | ${t("appName")}`, default: `${t("appName")} — ${t("tagline")}` },
    description: t("tagline"),
  };
}

// Every page depends on the session cookie (header, auth-gated pages), so never prerender.
export const dynamic = "force-dynamic";

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("a11y");

  return (
    // suppressHydrationWarning: the head script below adds the visitor's accessibility classes before React hydrates.
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        {/* Applies saved accessibility-menu settings before first paint, so there's no flash of the default look. */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT_SCRIPT }} />
      </head>
      <body className={`${heebo.variable} antialiased flex min-h-screen flex-col`}>
        <a
          href="#main"
          className="no-print sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-brand-ink"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <Header />
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 focus:outline-none">
            {children}
          </main>
          <footer className="no-print border-t border-line bg-surface">
            {/* pr-20 keeps the footer clear of the floating accessibility button in the bottom-right corner. */}
            <div className="mx-auto flex max-w-6xl flex-wrap gap-4 py-4 pl-4 pr-20 text-sm text-muted">
              <Link href="/accessibility" className="underline hover:text-ink">
                {t("statement")}
              </Link>
            </div>
          </footer>
          <AccessibilityMenu />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
