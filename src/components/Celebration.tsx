"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { WELCOME_COOKIE } from "@/lib/welcome";
import { Button } from "./ui";

/**
 * One-time welcome message for a new user's first diagnosis. (The confetti plays later,
 * when they reach their first report: see Confetti.) The welcome cookie is deleted right away, so a refresh or the back
 * button doesn't replay it.
 *
 * `active` is only read on mount: the page stays rendered with the component in
 * place, so a later server refresh (wizard autosave), which sees the cookie gone,
 * doesn't close the dialog early.
 *
 * Accessibility: the overlay is portalled to <body> and every other top-level
 * element is made `inert` while the dialog is open, so keyboard focus and the
 * screen reader's virtual cursor can't leave it. Tab cycles inside the dialog,
 * Escape closes it, and focus returns to where it was (or to the page heading).
 */
// Portals need `document`: true on the client after hydration, false while server-rendering.
const noopSubscribe = () => () => {};

export function Celebration({ active }: { active: boolean }) {
  const t = useTranslations("celebration");
  const [shown] = useState(active);
  const [open, setOpen] = useState(active);
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true, // client
    () => false, // server
  );
  const layerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shown) document.cookie = `${WELCOME_COOKIE}=; path=/; max-age=0; samesite=lax`;
  }, [shown]);

  // Focus trap: inert background, Tab cycling, Escape to close, focus restore.
  useEffect(() => {
    if (!open || !mounted) return;
    const layer = layerRef.current;
    const dialog = dialogRef.current;
    if (!layer || !dialog) return;

    const previous = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const madeInert = Array.from(document.body.children).filter((el): el is HTMLElement => el !== layer && el instanceof HTMLElement && !el.inert);
    madeInert.forEach((el) => (el.inert = true));

    const focusables = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter((el) => !el.hasAttribute("disabled"));
    if (!dialog.contains(document.activeElement)) (focusables()[0] ?? dialog).focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (e.shiftKey && (current === first || !dialog.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !dialog.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      madeInert.forEach((el) => (el.inert = false));
      const target = previous?.isConnected ? previous : (document.querySelector<HTMLElement>("main h1[tabindex]") ?? document.getElementById("main"));
      target?.focus();
    };
  }, [open, mounted]);


  if (!shown || !mounted) return null;
  return createPortal(
    <div ref={layerRef}>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4" onClick={() => setOpen(false)}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="celebration-title"
            aria-describedby="celebration-body"
            tabIndex={-1}
            data-testid="celebration"
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-md flex-col gap-4 rounded-lg border border-line bg-surface p-6 text-start shadow-lg focus:outline-none"
          >
            <div className="h-1 w-12 rounded-full bg-brand" aria-hidden />
            <h2 id="celebration-title" className="text-xl font-semibold">
              {t("title")}
            </h2>
            <p id="celebration-body" className="text-muted">
              {t("body")}
            </p>
            <div>
              <Button autoFocus onClick={() => setOpen(false)}>
                {t("cta")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}
