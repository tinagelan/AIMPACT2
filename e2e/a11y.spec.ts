import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Automated accessibility check (Israeli Standard 5568 is based on WCAG 2.0 AA).
 * Runs axe on every main page in Hebrew and English, signed out and signed in.
 * Automated checks catch roughly a third of issues; keyboard and screen-reader
 * behavior is covered by the targeted tests below.
 */
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function audit(page: Page, label: string) {
  await expect(page).toHaveTitle(/\S/); // Next.js streams the <title> in just after first paint
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const summary = violations.map((v) => `${label}: [${v.impact}] ${v.id} — ${v.help} (${v.nodes.length}) ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`);
  expect(summary, summary.join("\n")).toEqual([]);
}

async function signIn(page: Page, locale: string, email: string) {
  await page.goto(`/${locale}/login`);
  await page.getByRole("textbox").fill(email);
  await page.getByRole("button").filter({ hasText: /sign-in link|קישור/i }).click();
  await page.getByTestId("dev-login-link").click();
  await expect(page).toHaveURL(new RegExp(`/${locale}/app$`));
}

for (const locale of ["he", "en"] as const) {
  test(`axe: public pages (${locale})`, async ({ page }) => {
    for (const path of ["", "/login", "/pricing", "/accessibility", "/diagnosis/does-not-exist/wizard"]) {
      await page.goto(`/${locale}${path}`);
      await audit(page, `/${locale}${path}`);
    }
  });

  test(`axe: every menu mode (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await page.getByTestId("a11y-button").click();
    for (const mode of ["contrast", "links", "font", "motion"]) {
      await page.getByTestId(`a11y-${mode}`).click();
      await audit(page, `/${locale} with ${mode}`);
      await page.getByTestId(`a11y-${mode}`).click();
    }
    await audit(page, `/${locale} with menu open`);
  });

  test(`axe: signed-in flow (${locale})`, async ({ page }) => {
    await signIn(page, locale, `a11y-${locale}-${Date.now()}@example.test`);
    await audit(page, `/${locale}/app (empty)`);
    await page.goto(`/${locale}/app/new`);
    await audit(page, `/${locale}/app/new`);
    await page.locator('input[name="orgName"]').fill("A11y Ltd");
    await page.getByTestId("submit").click();
    await expect(page).toHaveURL(/wizard/);
    await expect(page.getByTestId("celebration")).toBeVisible();
    await audit(page, `wizard + celebration`);
    await page.getByTestId("celebration").getByRole("button").click();
    const base = page.url().replace(/\?.*$/, "");
    for (let step = 0; step <= 5; step++) {
      await page.goto(`${base}?step=${step}`);
      await expect(page.locator("h1")).toBeVisible();
      await audit(page, `wizard step ${step}`);
    }
    await page.getByTestId("see-report").click();
    await expect(page).toHaveURL(/report/);
    await audit(page, `report`);
    await page.goto(`/${locale}/app`);
    await audit(page, `/${locale}/app (with diagnosis)`);
  });
}

test("accessibility menu: keyboard, settings apply and persist, reset", async ({ page }) => {
  await page.goto("/he");
  const button = page.getByTestId("a11y-button");
  await expect(button).toHaveAccessibleName("תפריט נגישות");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  const panel = page.getByTestId("a11y-panel");
  await expect(panel).toBeVisible();
  await expect(panel.locator(":focus")).toHaveCount(1); // focus moved into the menu

  const html = page.locator("html");
  await panel.getByRole("button", { name: "הגדלת טקסט" }).click();
  await expect(html).toHaveAttribute("style", /font-size: 115%/);
  await page.getByTestId("a11y-contrast").click();
  await expect(page.getByTestId("a11y-contrast")).toHaveAttribute("aria-pressed", "true");
  await expect(html).toHaveClass(/a11y-contrast/);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(0, 0, 0)");

  // Escape closes and returns focus to the button.
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();

  // Settings persist across pages and reloads, applied before React loads.
  await page.goto("/he/pricing");
  await expect(html).toHaveClass(/a11y-contrast/);
  await expect(html).toHaveAttribute("style", /font-size: 115%/);

  await button.click();
  await panel.getByRole("button", { name: "איפוס הגדרות" }).click();
  await expect(html).not.toHaveClass(/a11y-contrast/);
  await expect(page.getByTestId("a11y-contrast")).toHaveAttribute("aria-pressed", "false");

  // The statement is one click away.
  await panel.getByRole("link", { name: "הצהרת נגישות" }).click();
  await expect(page).toHaveURL(/\/he\/accessibility$/);
  await expect(page.locator("h1")).toHaveText("הצהרת נגישות");
});

test("skip link, page titles, 404 and the statement", async ({ page }) => {
  await page.goto("/en/pricing");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();

  await expect(page).toHaveTitle("Pricing | AImpact");
  await page.goto("/he/accessibility");
  await expect(page).toHaveTitle("הצהרת נגישות | AImpact");
  await expect(page.getByRole("heading", { name: "תפריט הנגישות" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "פניות בנושא נגישות" })).toBeVisible();
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "הצהרת נגישות" })).toBeVisible();

  await page.goto("/he/diagnosis/does-not-exist/wizard"); // a page that calls notFound()
  await expect(page.locator("html")).toHaveAttribute("lang", "he");
  await expect(page.locator("h1")).toHaveText("הדף לא נמצא");
});
