"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { completeDiagnosis, saveProfile } from "@/app/actions";
import { Button, Card, cx } from "@/components/ui";
import type { BusinessProfile } from "@/engine/types";
import { BottlenecksStep, BusinessStep, ClarifyStep, EnrichStep, TeamStep, TechStep, type CatalogOption } from "./steps";

const STEPS = ["business", "team", "bottlenecks", "tech", "enrich", "clarify"] as const;

const sectionIndex = (s: string | undefined) => {
  const i = STEPS.indexOf(s as (typeof STEPS)[number]);
  return i >= 0 ? i : null;
};

export function Wizard({
  id,
  initialProfile,
  initialStep,
  catalog,
  aiEnabled,
}: {
  id: string;
  initialProfile: BusinessProfile;
  initialStep: number;
  catalog: CatalogOption[];
  aiEnabled: boolean;
}) {
  const t = useTranslations("wizard");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [profile, setProfile] = useState(initialProfile);
  const [step, setStep] = useState(initialStep);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  // The step holding a value the server refused, while saving is blocked.
  const [badSection, setBadSection] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  const first = useRef(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstStep = useRef(true);

  // On step change, move focus to the new step's heading so screen readers announce it.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  // Autosave (debounced) on every change.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStatus("saving");
    const h = setTimeout(async () => {
      const res = await saveProfile(id, profile, step);
      setStatus(res.ok ? "saved" : "error");
      setBadSection(res.ok ? null : sectionIndex(res.section));
    }, 700);
    return () => clearTimeout(h);
  }, [profile, step, id]);

  function go(next: number) {
    setStep(next);
    window.history.replaceState(null, "", `?step=${next}`);
    window.scrollTo({ top: 0 });
  }

  function finish() {
    startTransition(async () => {
      const res = await saveProfile(id, profile, STEPS.length);
      // Never build the report from older saved answers: stop and show what to fix.
      if (!res.ok) {
        setStatus("error");
        setBadSection(sectionIndex(res.section));
        return;
      }
      await completeDiagnosis(id, locale);
    });
  }

  const update = (fn: (p: BusinessProfile) => BusinessProfile) => setProfile((p) => fn(structuredClone(p)));
  const props = { profile, update, catalog, aiEnabled };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <h1 ref={heading} tabIndex={-1} className="flex-1 text-2xl font-bold focus:outline-none">
          {t(`steps.${STEPS[step]}`)}
        </h1>
        <span className="text-sm text-muted" aria-live="polite">
          {status === "saving" ? tc("saving") : status === "saved" ? tc("saved") : status === "error" ? tc("saveError") : ""}
        </span>
      </div>

      {status === "error" && (
        <div role="alert" data-testid="save-error" className="flex flex-wrap items-center gap-3 rounded-md border border-warn bg-warn-soft p-3 text-sm text-ink">
          <span className="flex-1">{badSection !== null ? t("saveBlocked", { step: t(`steps.${STEPS[badSection]}`) }) : t("saveBlockedGeneric")}</span>
          {badSection !== null && badSection !== step && (
            <Button variant="secondary" onClick={() => go(badSection)}>
              {t("saveBlockedGo")}
            </Button>
          )}
        </div>
      )}

      <ol className="grid grid-cols-6 gap-1" aria-label={t("stepOf", { current: step + 1, total: STEPS.length })}>
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => go(i)}
              className="flex h-6 w-full items-center rounded-full"
              title={t(`steps.${s}`)}
              aria-label={t(`steps.${s}`)}
              aria-current={i === step ? "step" : undefined}
            >
              <span aria-hidden className={cx("h-2 w-full rounded-full", i <= step ? "bg-brand" : "bg-line-strong/40")} />
            </button>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted">{t("stepOf", { current: step + 1, total: STEPS.length })}</p>

      <Card>
        {step === 0 && <BusinessStep {...props} />}
        {step === 1 && <TeamStep {...props} />}
        {step === 2 && <BottlenecksStep {...props} />}
        {step === 3 && <TechStep {...props} />}
        {step === 4 && <EnrichStep {...props} />}
        {step === 5 && <ClarifyStep {...props} />}
      </Card>

      <div className="flex justify-between">
        <Button variant="secondary" disabled={step === 0} onClick={() => go(step - 1)}>
          {tc("back")}
        </Button>
        {step < STEPS.length - 1 ? (
          <Button onClick={() => go(step + 1)}>{tc("next")}</Button>
        ) : (
          <Button onClick={finish} disabled={pending} data-testid="see-report">
            {t("clarify.generate")}
          </Button>
        )}
      </div>
    </div>
  );
}
