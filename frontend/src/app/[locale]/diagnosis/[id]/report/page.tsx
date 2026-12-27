import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Confetti } from "@/components/Confetti";
import { ReportView } from "@/components/report/ReportView";
import { db } from "@/lib/db";
import { buildReport } from "@/lib/diagnosis";
import { diagnosisTitle } from "@/lib/diagnosisMetadata";
import { REPORT_CONFETTI_COOKIE } from "@/lib/welcome";

export const generateMetadata = diagnosisTitle("report", "title");

export default async function ReportPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const confetti = (await cookies()).get(REPORT_CONFETTI_COOKIE)?.value === id;
  setRequestLocale(locale);
  const built = await buildReport(id);
  if (!built) notFound();
  const implemented = await db.implementedRecommendation.findMany({ where: { diagnosisId: id }, select: { recommendationId: true } });
  return (
    <>
      <Confetti active={confetti} />
      <ReportView
        report={built.view}
        orgName={built.profile.orgName || built.diagnosis.org.name}
        diagnosisId={id}
        implemented={implemented.map((i) => i.recommendationId)}
        months={built.profile.settings.horizonMonths}
      />
    </>
  );
}
