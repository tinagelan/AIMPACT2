import { afterEach, describe, expect, it, vi } from "vitest";
import { effectiveTier, paywallEnabled } from "./access";

afterEach(() => vi.unstubAllEnvs());

describe("paywall access", () => {
  it("opens the full analysis to everyone by default", () => {
    vi.stubEnv("PAYWALL_ENABLED", "");
    expect(paywallEnabled()).toBe(false);
    expect(effectiveTier("free")).toBe("paid");
    expect(effectiveTier("paid")).toBe("paid");
  });

  it("keeps the free/paid split when PAYWALL_ENABLED=true", () => {
    vi.stubEnv("PAYWALL_ENABLED", "true");
    expect(paywallEnabled()).toBe(true);
    expect(effectiveTier("free")).toBe("free");
    expect(effectiveTier("paid")).toBe("paid");
  });
});
