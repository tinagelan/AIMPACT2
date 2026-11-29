"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button, Card, Field, Input } from "@/components/ui";

function LoginForm() {
  const t = useTranslations("login");
  const ta = useTranslations("a11y");
  const locale = useLocale();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [devLink, setDevLink] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const sentRef = useRef<HTMLParagraphElement>(null);

  // The form is replaced by the confirmation; move focus there so it is announced.
  useEffect(() => {
    if (sent) sentRef.current?.focus();
  }, [sent]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFailed(false);
    let ok = false;
    try {
      const res = await fetch("/api/auth/request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, locale }) });
      const json = await res.json();
      ok = !!json.ok;
      if (ok) setDevLink(json.devLink);
    } catch {
      ok = false;
    }
    setBusy(false);
    if (ok) setSent(true);
    else setFailed(true);
  }

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-xl font-bold">{t("title")}</h1>
      {params.get("error") && (
        <p role="alert" className="mb-3 rounded bg-warn-soft p-2 text-sm text-warn">
          {t("invalid")}
        </p>
      )}
      {sent ? (
        <div className="flex flex-col gap-3 text-sm">
          <p ref={sentRef} tabIndex={-1} role="status">
            {t("sent")}
          </p>
          {devLink && (
            <p className="rounded bg-bg p-2">
              {t("devLink")}{" "}
              <a href={devLink} className="font-medium text-brand underline" data-testid="dev-login-link">
                {devLink.slice(0, 48)}…
              </a>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4" aria-busy={busy}>
          <Field label={t("email")} required>
            <Input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              name="email"
              autoComplete="email"
              aria-invalid={failed || undefined}
              aria-describedby={failed ? "login-error" : undefined}
            />
          </Field>
          {failed && (
            <p id="login-error" role="alert" className="rounded bg-warn-soft p-2 text-sm text-warn">
              {ta("requestFailed")}
            </p>
          )}
          <Button disabled={busy}>{busy ? ta("sending") : t("submit")}</Button>
        </form>
      )}
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
