import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { loadCatalog } from "@/catalog/repository";
import { redirect } from "@/i18n/navigation";
import { getOwnedDiagnosis } from "@/lib/diagnosis";
import { effectiveTier } from "@/paywall/access";
import { Simulator } from "./Simulator";
import { diagnosisTitle } from "@/lib/diagnosisMetadata";

export const generateMetadata = diagnosisTitle("simulator", "title");

export default async function SimulatorPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const owned = await getOwnedDiagnosis(id);
  if (!owned) notFound();
  // Full figures only for the paid tier (everyone, while the paywall is off).
  if (effectiveTier(owned.diagnosis.tier) !== "paid") return redirect({ href: `/pricing?d=${id}`, locale });
  return <Simulator id={id} profile={owned.profile} catalog={await loadCatalog()} />;
}
