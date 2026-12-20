"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui";

/**
 * Opens the browser's print dialog only when the user asks for it. Printing on
 * page load was an unexpected change of context (WCAG 3.2.1).
 */
export function AutoPrint() {
  const t = useTranslations("a11y");
  return (
    <div className="no-print mb-6 flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface p-4">
      <Button type="button" onClick={() => window.print()} data-testid="print">
        {t("print")}
      </Button>
      <p className="text-sm text-muted">{t("printHint")}</p>
    </div>
  );
}
