import { getTranslations, setRequestLocale } from "next-intl/server";
import { Badge, Card } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { paywallEnabled } from "@/paywall/access";
import { PRICE_NIS } from "@/paywall/payments";
import { UnlockButton } from "./UnlockButton";
import { pageTitle } from "@/lib/metadata";

export const generateMetadata = pageTitle("pricing", "title");

export default async function Pricing({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ d?: string }> }) {
  const { locale } = await params;
  const { d } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("pricing");
  const paywall = paywallEnabled();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{t("title")}</h1>
      {!paywall && (
        <Card className="border-brand bg-brand-soft">
          <p className="mb-3 text-sm">{t("pilotNote")}</p>
          <Link href="/app/new" className="inline-block rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-ink">
            {t("start")}
          </Link>
        </Card>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-1 text-lg font-semibold">{t("free")}</h2>
          <p className="text-2xl font-bold">₪0</p>
          <p className="mt-3 text-sm text-muted">{t("freeItems")}</p>
        </Card>
        <Card className="border-brand">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{t("paid")}</h2>
            {!paywall && <Badge tone="money">{t("pilotBadge")}</Badge>}
          </div>
          <p className="text-2xl font-bold">{paywall ? t("paidPrice", { price: PRICE_NIS }) : t("pilotPrice", { price: PRICE_NIS })}</p>
          <p className="mt-3 text-sm text-muted">{t("paidItems")}</p>
          {paywall && d && <UnlockButton diagnosisId={d} />}
        </Card>
      </div>
    </div>
  );
}
