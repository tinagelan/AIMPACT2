import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { isRtl, routing } from "@/i18n/routing";
import "../globals.css";

const heebo = Heebo({ subsets: ["hebrew", "latin"], variable: "--font-heebo" });

export const metadata: Metadata = {
  title: { default: "AImpact", template: "%s | AImpact" },
  description: "Business efficiency diagnosis for SMBs",
};

// Every page depends on the session cookie (header, auth-gated pages), so never prerender.
export const dynamic = "force-dynamic";

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("common");

  return (
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"}>
      <body className={`${heebo.variable} antialiased min-h-screen`}>
        <NextIntlClientProvider>
          {/* WCAG 2.4.1: first focusable element on every page */}
          <a
            href="#main"
            className="no-print sr-only rounded-md bg-brand px-4 py-2 font-medium text-brand-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100]"
          >
            {t("skipToContent")}
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 focus:outline-none">
            {children}
          </main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
