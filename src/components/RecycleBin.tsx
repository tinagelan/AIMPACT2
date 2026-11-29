import type { Ref } from "react";

export const FLY_MS = 650;

/**
 * Recycle-bin target in the bottom corner of "My diagnoses" (bottom-left in RTL,
 * bottom-right in LTR). It is a visual landmark for the delete animation: deleted
 * cards fly into it and the badge counts them. It isn't interactive yet, so it is
 * exposed as an image with a label stating the count.
 *
 * `hits` changes on every landing; it keys the icon so the bump animation restarts.
 */
export function RecycleBin({ ref, count, hits, label }: { ref: Ref<HTMLDivElement>; count: number; hits: number; label: string }) {
  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-testid="recycle-bin"
      className="no-print fixed bottom-6 end-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-line-strong bg-surface text-muted shadow-lg"
    >
      <span key={hits} className={hits > 0 ? "animate-bin-bump motion-reduce:animate-none" : undefined}>
        <TrashIcon size={24} />
      </span>
      {count > 0 && (
        <span aria-hidden className="num absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-warn px-1 text-xs font-bold text-white">
          {count}
        </span>
      )}
    </div>
  );
}

export function TrashIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
    </svg>
  );
}

/**
 * Flies a visual copy of `card` along an arc into `bin`, shrinking and tilting it.
 * The copy is aria-hidden and inert, so assistive technology never sees it; the
 * caller announces the deletion separately. Resolves when the flight ends.
 */
export function flyToBin(card: HTMLElement, bin: HTMLElement): Promise<void> {
  const r = card.getBoundingClientRect();
  const b = bin.getBoundingClientRect();
  const ghost = card.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  ghost.inert = true;
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    width: `${r.width}px`,
    height: `${r.height}px`,
    margin: "0",
    zIndex: "45",
    pointerEvents: "none",
    opacity: "1",
  });
  document.body.appendChild(ghost);

  const dx = b.left + b.width / 2 - (r.left + r.width / 2);
  const dy = b.top + b.height / 2 - (r.top + r.height / 2);
  const anim = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.25 - 60}px) scale(0.55) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.06) rotate(-20deg)`, opacity: 0.3 },
    ],
    { duration: FLY_MS, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" },
  );
  return anim.finished.then(
    () => ghost.remove(),
    () => ghost.remove(),
  );
}
