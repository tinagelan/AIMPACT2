"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  A11Y_TOGGLES,
  applyA11ySettings,
  DEFAULT_A11Y,
  readA11ySettings,
  TEXT_SIZES,
  writeA11ySettings,
  type A11ySettings,
} from "@/lib/a11ySettings";

/**
 * Floating accessibility menu (blue button with a person icon). A disclosure, not a
 * modal: the page stays usable while it's open. Escape or a click outside closes it
 * and returns focus to the button.
 */
export function AccessibilityMenu() {
  const t = useTranslations("a11yMenu");
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<A11ySettings>(DEFAULT_A11Y);
  const panelId = useId();
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setS(readA11ySettings()), []);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  function update(next: A11ySettings) {
    setS(next);
    applyA11ySettings(next);
    writeA11ySettings(next);
  }

  const sizeIndex = Math.max(0, TEXT_SIZES.indexOf(s.size as (typeof TEXT_SIZES)[number]));
  const optionCls =
    "flex w-full items-center justify-between gap-3 rounded-md border border-line px-3 py-2 text-start text-sm hover:bg-bg aria-pressed:border-a11y aria-pressed:bg-a11y-soft aria-pressed:font-semibold";

  return (
    <div className="no-print">
      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-labelledby={titleId}
          data-testid="a11y-panel"
          className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] z-[70] flex max-h-[calc(100dvh-7rem)] w-72 max-w-[calc(100vw-2rem)] flex-col gap-3 overflow-y-auto rounded-lg border border-line bg-surface p-4 text-ink shadow-lg"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id={titleId} className="text-base font-bold">
              {t("title")}
            </h2>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label={t("close")}
              className="rounded-md px-2 py-1 text-lg leading-none text-muted hover:text-ink"
            >
              <span aria-hidden>×</span>
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium" id={`${titleId}-size`}>
              {t("textSize")}
            </span>
            <div className="flex items-center gap-2" role="group" aria-labelledby={`${titleId}-size`}>
              <button
                type="button"
                dir="ltr"
                className="h-9 w-11 rounded-md border border-line text-sm font-bold hover:bg-bg disabled:opacity-40"
                onClick={() => update({ ...s, size: TEXT_SIZES[sizeIndex - 1] })}
                disabled={sizeIndex === 0}
                aria-label={t("smaller")}
              >
                A−
              </button>
              <output className="flex-1 text-center text-sm tabular-nums" aria-live="polite" dir="ltr">
                {t("sizeValue", { pct: s.size })}
              </output>
              <button
                type="button"
                dir="ltr"
                className="h-9 w-11 rounded-md border border-line text-base font-bold hover:bg-bg disabled:opacity-40"
                onClick={() => update({ ...s, size: TEXT_SIZES[sizeIndex + 1] })}
                disabled={sizeIndex === TEXT_SIZES.length - 1}
                aria-label={t("larger")}
              >
                A+
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {A11Y_TOGGLES.map((k) => (
              <button key={k} type="button" aria-pressed={s[k]} className={optionCls} onClick={() => update({ ...s, [k]: !s[k] })} data-testid={`a11y-${k}`}>
                <span>{t(k)}</span>
                <span aria-hidden className="text-xs">
                  {s[k] ? "✓" : ""}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-line pt-3 text-sm">
            <button type="button" onClick={() => update(DEFAULT_A11Y)} className="rounded-md px-2 py-1 text-muted underline hover:text-ink">
              {t("reset")}
            </button>
            <Link href="/accessibility" className="font-medium text-a11y underline" onClick={() => setOpen(false)}>
              {t("statement")}
            </Link>
          </div>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        aria-label={t("open")}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((o) => !o)}
        data-testid="a11y-button"
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right,0px))] z-[70] flex h-12 w-12 items-center justify-center rounded-full bg-a11y text-white shadow-lg ring-2 ring-white hover:brightness-110"
      >
        <PersonIcon />
      </button>
    </div>
  );
}

/** The international accessibility symbol: a person with open arms. */
function PersonIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false">
      <circle cx="12" cy="4" r="2.2" />
      <path d="M4.2 7.6a1 1 0 0 1 1.2-.8c2.2.5 4.4.8 6.6.8s4.4-.3 6.6-.8a1 1 0 1 1 .4 2c-1.7.4-3.4.6-5 .7v3.2l1.9 7.6a1 1 0 1 1-1.9.5L12.3 15h-.6L10 20.8a1 1 0 1 1-1.9-.5L10 12.7V9.5c-1.6-.1-3.3-.3-5-.7a1 1 0 0 1-.8-1.2Z" />
    </svg>
  );
}
