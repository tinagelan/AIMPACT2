"use client";

import { useState } from "react";
import { authClient } from "@/lib/authClient";

export function SignOutButton({ label, locale, className }: { label: string; locale: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    try {
      await authClient.signOut();
    } finally {
      // Full reload so the server-rendered header drops the signed-in state.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `/${locale}`;
    }
  }
  return (
    <button type="button" onClick={signOut} disabled={busy} className={className ?? "text-sm text-muted hover:text-ink"}>
      {label}
    </button>
  );
}
