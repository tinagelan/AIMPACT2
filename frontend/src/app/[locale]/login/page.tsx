"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button, Card, cx, Field, Input } from "@/components/ui";
import { authClient } from "@/lib/authClient";

type Mode = "signin" | "signup" | "code" | "reset";
type Result = { error?: { code?: string; message?: string } | null } | undefined | void;

const ERROR_KEYS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "errInvalidCredentials",
  invalid_credentials: "errInvalidCredentials",
  USER_ALREADY_EXISTS: "errUserExists",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "errUserExists",
  INVALID_OTP: "errInvalidCode",
  OTP_EXPIRED: "errCodeExpired",
  TOO_MANY_ATTEMPTS: "errTooManyAttempts",
  PASSWORD_TOO_SHORT: "errPasswordShort",
  INVALID_EMAIL: "errInvalidEmail",
};

function LoginForm() {
  const t = useTranslations("login");
  const locale = useLocale();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();

  const afterLogin = () => {
    const next = params.get("redirectTo");
    // Only same-site paths; never "//host".
    window.location.href = next && next.startsWith("/") && !next.startsWith("//") ? next : `/${locale}/app?welcome=1`;
  };

  function switchMode(m: Mode) {
    setMode(m);
    setError(undefined);
    setNotice(undefined);
    setCodeSent(false);
    setCode("");
  }

  /** Runs an auth call; returns true on success, otherwise shows a translated error. */
  async function run(fn: () => Promise<Result>): Promise<boolean> {
    setBusy(true);
    setError(undefined);
    try {
      const res = await fn();
      if (res && res.error) {
        const key = res.error.code ? ERROR_KEYS[res.error.code] : undefined;
        setError(key ? t(key) : res.error.message || t("errGeneric"));
        return false;
      }
      return true;
    } catch (e) {
      const err = e as { code?: string; message?: string };
      const key = err?.code ? ERROR_KEYS[err.code] : undefined;
      setError(key ? t(key) : t("errGeneric"));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const addr = email.trim().toLowerCase();
    if (mode === "signin") {
      if (await run(() => authClient.signIn.email({ email: addr, password }))) afterLogin();
    } else if (mode === "signup") {
      const displayName = name.trim() || addr.split("@")[0];
      if (await run(() => authClient.signUp.email({ email: addr, password, name: displayName }))) afterLogin();
    } else if (!codeSent) {
      const type = mode === "reset" ? "forget-password" : "sign-in";
      if (await run(() => authClient.emailOtp.sendVerificationOtp({ email: addr, type }))) {
        setCodeSent(true);
        setNotice(t("codeSent"));
      }
    } else if (mode === "code") {
      if (await run(() => authClient.signIn.emailOtp({ email: addr, otp: code.trim() }))) afterLogin();
    } else {
      if (await run(() => authClient.emailOtp.resetPassword({ email: addr, otp: code.trim(), password }))) {
        switchMode("signin");
        setNotice(t("passwordReset"));
      }
    }
  }

  async function google() {
    await run(() => authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}/${locale}/app?welcome=1` }));
  }

  const submitLabel = {
    signin: t("signInSubmit"),
    signup: t("signUpSubmit"),
    code: codeSent ? t("codeSubmit") : t("sendCode"),
    reset: codeSent ? t("resetSubmit") : t("sendCode"),
  }[mode];

  const tabs: [Mode, string][] = [
    ["signin", t("tabSignIn")],
    ["signup", t("tabSignUp")],
    ["code", t("tabCode")],
  ];

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="mb-4 text-xl font-bold">{mode === "reset" ? t("resetTitle") : t("title")}</h1>

      {mode !== "reset" && (
        <>
          <Button type="button" variant="secondary" className="w-full" onClick={google} disabled={busy}>
            {t("google")}
          </Button>
          <div className="my-4 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" />
            {t("or")}
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="mb-4 flex gap-1 rounded-lg bg-bg p-1 text-sm" role="tablist">
            {tabs.map(([m, label]) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={cx("flex-1 rounded-md px-2 py-1.5", mode === m ? "bg-surface font-medium shadow-sm" : "text-muted hover:text-ink")}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}

      {notice && (
        <p className="mb-3 rounded bg-bg p-2 text-sm" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p id="login-error" className="mb-3 rounded bg-warn-soft p-2 text-sm text-warn" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4" aria-busy={busy}>
        {mode === "signup" && (
          <Field label={t("name")}>
            <Input value={name} onChange={(e) => setName(e.target.value)} name="name" autoComplete="name" />
          </Field>
        )}
        <Field label={t("email")} required>
          <Input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            name="email"
            autoComplete="email"
            readOnly={codeSent}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
          />
        </Field>
        {(mode === "code" || mode === "reset") && codeSent && (
          <Field label={t("code")} required>
            <Input
              required
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              name="code"
            />
          </Field>
        )}
        {(mode === "signin" || mode === "signup" || (mode === "reset" && codeSent)) && (
          <Field label={mode === "reset" ? t("newPassword") : t("password")} hint={mode !== "signin" ? t("passwordHint") : undefined} required>
            <Input
              type="password"
              required
              minLength={8}
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              name="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
            />
          </Field>
        )}
        <Button disabled={busy}>{busy ? t("working") : submitLabel}</Button>
      </form>

      <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
        {mode === "signin" && (
          <button type="button" className="text-brand underline" onClick={() => switchMode("reset")}>
            {t("forgot")}
          </button>
        )}
        {mode === "reset" && (
          <button type="button" className="text-brand underline" onClick={() => switchMode("signin")}>
            {t("backToSignIn")}
          </button>
        )}
        {codeSent && (
          <button type="button" className="text-muted underline" onClick={() => switchMode(mode)}>
            {t("changeEmail")}
          </button>
        )}
      </div>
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
