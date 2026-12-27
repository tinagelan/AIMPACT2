"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { deleteDiagnosis } from "@/app/actions";
import { flyToBin, RecycleBin, TrashIcon } from "@/components/RecycleBin";
import { Badge, Button, cx } from "@/components/ui";
import { Link } from "@/i18n/navigation";

export interface DiagnosisItem {
  id: string;
  orgName: string;
  verticalLabel: string;
  status: "in_progress" | "completed";
  tier: "free" | "paid";
}

/** idle → deleting (server call, spinner) → removing (card flies to the bin, row collapses) → gone */
type Phase = "idle" | "deleting" | "removing";

const COLLAPSE_MS = 450;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function DiagnosisList({ items: initial, showTier = true }: { items: DiagnosisItem[]; showTier?: boolean }) {
  const t = useTranslations("dashboard");
  const ta = useTranslations("a11y");
  const [items, setItems] = useState(initial);
  const [phase, setPhase] = useState<Record<string, Phase>>({});
  const [pending, setPending] = useState<DiagnosisItem | null>(null);
  const [toast, setToast] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const bin = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLDivElement>());
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  const [deletedNames, setDeletedNames] = useState<string[]>([]);
  const [binHits, setBinHits] = useState(0);

  useEffect(() => {
    if (pending) dialog.current?.showModal();
    else dialog.current?.close();
  }, [pending]);

  // Success toasts auto-hide after a generous delay; errors stay until dismissed (WCAG 2.2.1).
  useEffect(() => {
    if (!toast || toast.tone === "error") return;
    const h = setTimeout(() => setToast(null), 10000);
    return () => clearTimeout(h);
  }, [toast]);

  async function confirmDelete() {
    const item = pending;
    if (!item) return;
    setPending(null);
    setPhase((p) => ({ ...p, [item.id]: "deleting" }));
    let ok = false;
    try {
      ok = (await deleteDiagnosis(item.id)).ok;
    } catch {
      ok = false;
    }
    if (!ok) {
      setPhase((p) => ({ ...p, [item.id]: "idle" }));
      setToast({ tone: "error", text: t("deleteError", { name: item.orgName }) });
      return;
    }
    // The card flies into the recycle bin while its row collapses. With reduced
    // motion there is no flight: the row just closes (instantly, via motion-reduce).
    const card = cards.current.get(item.id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flight = card && bin.current && !reduce ? flyToBin(card, bin.current) : Promise.resolve();
    setPhase((p) => ({ ...p, [item.id]: "removing" }));
    await Promise.all([flight, wait(reduce ? 0 : COLLAPSE_MS)]);

    // Keyboard focus was on the (now removed) delete button: move it to the next
    // card, or the previous one, or the page heading, instead of dropping to <body>.
    const list = itemsRef.current;
    const idx = list.findIndex((x) => x.id === item.id);
    const neighbour = list[idx + 1] ?? list[idx - 1];
    const focusLost = !document.activeElement || document.activeElement === document.body || !!card?.contains(document.activeElement);

    setItems((l) => l.filter((x) => x.id !== item.id));
    setDeletedNames((n) => [...n, item.orgName]);
    setBinHits((h) => h + 1);
    setToast({ tone: "ok", text: t("deleted", { name: item.orgName }) });
    if (focusLost) {
      requestAnimationFrame(() => {
        const target = (neighbour && cards.current.get(neighbour.id)) || document.getElementById("dashboard-title");
        target?.focus();
      });
    }
  }

  return (
    <>
      {items.length === 0 && <p className="text-muted">{t("empty")}</p>}
      <ul className="flex flex-col" aria-label={t("title")}>
        {items.map((d) => {
          const ph = phase[d.id] ?? "idle";
          const busy = ph !== "idle";
          return (
            <li
              key={d.id}
              data-testid="diagnosis-card"
              data-phase={ph}
              className={cx(
                "grid transition-all ease-in-out motion-reduce:transition-none",
                ph === "removing" ? "mb-0 grid-rows-[0fr]" : "mb-3 grid-rows-[1fr]",
              )}
              style={{ transitionDuration: `${COLLAPSE_MS}ms` }}
            >
              <div className="overflow-hidden">
                <div
                  ref={(el) => {
                    if (el) cards.current.set(d.id, el);
                    else cards.current.delete(d.id);
                  }}
                  tabIndex={-1}
                  aria-busy={busy}
                  className={cx(
                    "card relative flex flex-wrap items-center gap-3 rounded-lg border p-5 shadow-sm transition-colors duration-300",
                    busy ? "border-warn bg-warn-soft" : "border-line bg-surface",
                    // The flying copy replaces the card visually, so hide the original at once.
                    ph === "removing" && "opacity-0",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className={cx("font-semibold", busy && "text-warn line-through")}>{d.orgName}</div>
                    <div className="text-sm text-muted">{d.verticalLabel}</div>
                  </div>
                  {busy ? (
                    <span className="flex items-center gap-2 text-sm font-medium text-warn" role="status">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-warn border-t-transparent motion-reduce:animate-none" aria-hidden />
                      {t("deleting")}
                    </span>
                  ) : (
                    <>
                      <Badge tone={d.status === "completed" ? "money" : "neutral"}>{t(d.status)}</Badge>
                      {showTier && <Badge tone={d.tier === "paid" ? "brand" : "neutral"}>{t(d.tier)}</Badge>}
                      <Link href={`/diagnosis/${d.id}/wizard`} className="text-sm text-brand underline">
                        {t("continue")}
                      </Link>
                      {d.status === "completed" && (
                        <Link href={`/diagnosis/${d.id}/report`} className="text-sm font-medium text-brand underline">
                          {t("report")}
                        </Link>
                      )}
                      <Button
                        type="button"
                        variant="danger"
                        className="px-2 py-1"
                        onClick={() => setPending(d)}
                        aria-label={t("deleteAria", { name: d.orgName })}
                        data-testid="delete-diagnosis"
                      >
                        <TrashIcon />
                        {t("delete")}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setPending(null)}
        aria-labelledby="delete-title"
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-black/40"
        data-testid="delete-dialog"
      >
        {pending && (
          <div className="flex flex-col gap-4 p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warn-soft text-warn">
                <TrashIcon />
              </span>
              <div>
                <h2 id="delete-title" className="text-lg font-semibold">
                  {t("deleteTitle")}
                </h2>
                <p className="mt-1 text-sm text-muted">{t("deleteBody", { name: pending.orgName })}</p>
              </div>
            </div>
            {pending.tier === "paid" && <p className="rounded-md bg-avoid-soft p-3 text-sm text-avoid">{t("deletePaidWarning")}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setPending(null)} autoFocus>
                {t("cancel")}
              </Button>
              <Button type="button" className="bg-warn text-white hover:opacity-90" onClick={confirmDelete} data-testid="confirm-delete">
                {t("confirmDelete")}
              </Button>
            </div>
          </div>
        )}
      </dialog>

      <RecycleBin
        ref={bin}
        hits={binHits}
        deleted={deletedNames}
        text={{
          label: t("binLabel", { count: deletedNames.length }),
          title: t("binTitle"),
          empty: t("binEmpty"),
          permanent: t("binPermanent"),
          close: ta("dismiss"),
        }}
      />

      {/* Sits above the recycle bin on narrow screens so the two never overlap. */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 flex justify-center px-4 sm:bottom-6">
        {toast && (
          <div
            role="status"
            data-testid="delete-toast"
            className={cx(
              "pointer-events-auto flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium shadow-lg",
              toast.tone === "ok" ? "bg-ink text-surface" : "bg-warn text-white",
            )}
          >
            <span>
              <span aria-hidden>{toast.tone === "ok" ? "✓ " : ""}</span>
              {toast.text}
            </span>
            <button type="button" onClick={() => setToast(null)} aria-label={ta("dismiss")} className="rounded px-1 text-base leading-none focus-visible:outline-current">
              <span aria-hidden>×</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
