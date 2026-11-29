import { getTranslations, setRequestLocale } from "next-intl/server";
import { Card } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { currentUser } from "@/lib/auth";

export default async function Landing({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const user = await currentUser();
  const points = ["p1", "p2", "p3", "p4"] as const;
  return (
    <div className="flex flex-col gap-10">
      <section className="on-navy relative overflow-hidden rounded-2xl bg-navy px-6 py-12 sm:px-12 sm:py-16">
        <BlueprintBackdrop rtl={locale === "he"} />
        {/* On md+ the text keeps to the start ~55% so it never sits on the chart. */}
        <div className="relative flex max-w-3xl flex-col items-start gap-5 md:max-w-[55%]">
          <span className="h-px w-12 bg-gold" aria-hidden />
          <h1 className="text-4xl leading-tight text-navy-ink sm:text-5xl">{t("title")}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-navy-muted">{t("subtitle")}</p>
          <Link href={user ? "/app/new" : "/login"} className="mt-2 rounded-md bg-gold px-6 py-3 font-medium text-navy hover:opacity-90">
            {t("cta")}
          </Link>
        </div>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {points.map((p) => (
          <Card key={p}>
            <h2 className="mb-2 font-semibold text-ink">{t(`${p}t`)}</h2>
            <p className="text-sm leading-relaxed text-muted">{t(`${p}b`)}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}

/**
 * Decorative hero background: a fine "blueprint" grid across the panel, plus an
 * analytical chart of a rising trend on the side away from the text (left in RTL,
 * right in LTR). Purely visual (aria-hidden); the grid is faint enough that the
 * hero text keeps its contrast. On md+ the chart sits beside the text; on narrow
 * screens it becomes a faint layer along the bottom of the panel, behind the text.
 */
function BlueprintBackdrop({ rtl }: { rtl: boolean }) {
  const line = "30,232 90,218 150,226 210,184 270,192 330,146 390,118 450,58";
  const points = line.split(" ").map((p) => p.split(",").map(Number));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* Grid: minor lines every 24px, major lines every 120px */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            "linear-gradient(rgba(180,191,214,0.13) 1px, transparent 1px)",
            "linear-gradient(90deg, rgba(180,191,214,0.13) 1px, transparent 1px)",
            "linear-gradient(rgba(180,191,214,0.06) 1px, transparent 1px)",
            "linear-gradient(90deg, rgba(180,191,214,0.06) 1px, transparent 1px)",
          ].join(","),
          backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
        }}
      />
      {/* Rising chart, fading out toward the text */}
      <svg
        viewBox="0 0 480 290"
        // Anchor to the end side (away from the text and CTA, which sit at the start).
        preserveAspectRatio={rtl ? "xMinYMax meet" : "xMaxYMax meet"}
        // Explicit width: an <svg> with a height would otherwise size itself from its aspect ratio.
        className="absolute start-4 end-4 bottom-4 h-[55%] w-[calc(100%-2rem)] opacity-55 md:start-auto md:end-8 md:top-8 md:bottom-8 md:h-auto md:w-[40%] md:opacity-100"
        fill="none"
      >
        {/* Dashed value lines */}
        {[58, 116, 174, 232].map((y) => (
          <line key={y} x1="30" x2="460" y1={y} y2={y} stroke="#b4bfd6" strokeOpacity="0.22" strokeDasharray="3 5" />
        ))}
        {/* Axes and ticks */}
        <path d="M30 20 V262 H462" stroke="#b4bfd6" strokeOpacity="0.45" />
        {[90, 150, 210, 270, 330, 390, 450].map((x) => (
          <line key={x} x1={x} x2={x} y1="262" y2="268" stroke="#b4bfd6" strokeOpacity="0.45" />
        ))}
        {/* Volume bars */}
        {points.map(([x], i) => (
          <rect key={x} x={x - 7} y={262 - (14 + i * 5)} width="14" height={14 + i * 5} fill="#b4bfd6" fillOpacity="0.08" />
        ))}
        {/* Area under the curve */}
        <polygon points={`30,262 ${line} 450,262`} fill="#d4b26e" fillOpacity="0.07" />
        {/* Trend line and data points */}
        <polyline points={line} stroke="#d4b26e" strokeOpacity="0.75" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.5" fill="#0d2150" stroke="#d4b26e" strokeOpacity="0.8" strokeWidth="1.5" />
        ))}
        {/* Latest point highlight and projection */}
        <circle cx="450" cy="58" r="9" stroke="#d4b26e" strokeOpacity="0.35" />
        <path d="M450 58 L462 30" stroke="#d4b26e" strokeOpacity="0.45" strokeDasharray="3 4" />
      </svg>
    </div>
  );
}
