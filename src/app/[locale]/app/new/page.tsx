import { getTranslations, setRequestLocale } from "next-intl/server";
import { createDiagnosis } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { Card, Field, Input, Select, Textarea } from "@/components/ui";
import { redirect } from "@/i18n/navigation";
import { currentUser } from "@/lib/auth";
import { VERTICALS } from "@/lib/profileSchema";
import { pageTitle } from "@/lib/metadata";

export const generateMetadata = pageTitle("onboarding", "title");

export default async function NewDiagnosis({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!(await currentUser())) return redirect({ href: "/login", locale });
  const t = await getTranslations("onboarding");
  const tv = await getTranslations("enum.vertical");
  const ta = await getTranslations("a11y");

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[3fr_2fr]">
      <Card>
        <h1 className="mb-5 text-2xl font-bold">{t("title")}</h1>
        <form action={createDiagnosis} className="flex flex-col gap-4">
          <p className="text-xs text-muted">{ta("requiredNote")}</p>
          <input type="hidden" name="locale" value={locale} />
          <Field label={t("orgName")} required>
            <Input name="orgName" required maxLength={120} />
          </Field>
          <Field label={t("vertical")}>
            <Select name="vertical" defaultValue="professional_services">
              {VERTICALS.map((v) => (
                <option key={v} value={v}>
                  {tv(v)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("goal")}>
            <Textarea name="goal" maxLength={500} rows={3} placeholder={t("goalPlaceholder")} />
          </Field>
          <SubmitButton pendingLabel={t("starting")}>{t("start")}</SubmitButton>
        </form>
      </Card>
      <Card className="bg-brand-soft">
        <h2 className="mb-3 font-semibold">{t("privacyTitle")}</h2>
        <ul className="flex list-disc flex-col gap-2 ps-5 text-sm">
          <li>{t("privacy1")}</li>
          <li>{t("privacy2")}</li>
          <li>{t("privacy3")}</li>
          <li>{t("privacy4")}</li>
        </ul>
      </Card>
    </div>
  );
}
