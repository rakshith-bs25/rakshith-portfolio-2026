import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openHome } from "./helpers";

const serious = (v: { impact?: string | null }[]) => v.filter((x) => x.impact === "serious" || x.impact === "critical");

test.describe("Accessibility (axe-core, WCAG 2.1 AA)", () => {
  test("home page has no serious violations", async ({ page }) => {
    await openHome(page);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(serious(r.violations).map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test("chat has no serious violations", async ({ page }) => {
    await openHome(page);
    await page.goto("/#chat");
    await expect(page.locator("#cin")).toBeVisible();
    const r = await new AxeBuilder({ page }).include("#chatV").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(serious(r.violations).map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
