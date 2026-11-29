import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Card } from "@/components/ui";
import { ACCESSIBILITY_STATEMENT_UPDATED, accessibilityContact } from "@/lib/accessibility";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "accessibility" });
  return { title: t("title") };
}

const DONE = ["done1", "done2", "done3", "done4", "done5", "done6", "done7"] as const;
const HOW = ["how1", "how2", "how3", "how4"] as const;
const LIMITS = ["limits1", "limits2", "limits3"] as const;

export default async function AccessibilityStatement({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("accessibility");
  const c = accessibilityContact();
  const rows = (
    [
      ["contactName", c.name, null],
      ["contactPhone", c.phone, c.phone && `tel:${c.phone.replace(/[^\d+]/g, "")}`],
      ["contactEmail", c.email, c.email && `mailto:${c.email}`],
      ["contactAddress", c.address, null],
    ] as const
  ).filter(([, v]) => v);
  const date = new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "en-GB", { dateStyle: "long" }).format(new Date(ACCESSIBILITY_STATEMENT_UPDATED));

  return (
    <Card className="mx-auto flex max-w-3xl flex-col gap-6 text-sm leading-relaxed">
      <div>
        <h1 className="mb-3 text-2xl font-bold">{t("title")}</h1>
        <p>{t("intro")}</p>
      </div>

      <section aria-labelledby="a11y-standard">
        <h2 id="a11y-standard" className="mb-2 text-lg font-semibold">
          {t("standardTitle")}
        </h2>
        <p>{t("standard")}</p>
      </section>

      <section aria-labelledby="a11y-done">
        <h2 id="a11y-done" className="mb-2 text-lg font-semibold">
          {t("doneTitle")}
        </h2>
        <ul className="flex list-disc flex-col gap-1 ps-5">
          {DONE.map((k) => (
            <li key={k}>{t(k)}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="a11y-how">
        <h2 id="a11y-how" className="mb-2 text-lg font-semibold">
          {t("howTitle")}
        </h2>
        <ul className="flex list-disc flex-col gap-1 ps-5">
          {HOW.map((k) => (
            <li key={k}>{t(k)}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="a11y-limits">
        <h2 id="a11y-limits" className="mb-2 text-lg font-semibold">
          {t("limitsTitle")}
        </h2>
        <ul className="mb-2 flex list-disc flex-col gap-1 ps-5">
          {LIMITS.map((k) => (
            <li key={k}>{t(k)}</li>
          ))}
        </ul>
        <p>{t("limitsAlt")}</p>
      </section>

      <section aria-labelledby="a11y-contact">
        <h2 id="a11y-contact" className="mb-2 text-lg font-semibold">
          {t("contactTitle")}
        </h2>
        <p className="mb-3">{t("contactIntro")}</p>
        {rows.length > 0 ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1" data-testid="a11y-contact">
            {rows.map(([k, v, href]) => (
              <div key={k} className="contents">
                <dt className="font-medium">{t(k)}</dt>
                <dd>
                  {href ? (
                    <a href={href} className="text-brand underline" dir="ltr">
                      {v}
                    </a>
                  ) : (
                    v
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="rounded bg-avoid-soft p-3 text-avoid">{t("contactMissing")}</p>
        )}
      </section>

      <p className="text-muted">{t("updated", { date })}</p>
    </Card>
  );
}
