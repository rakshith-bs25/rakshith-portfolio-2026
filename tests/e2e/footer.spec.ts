import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test.describe("Footer and legal pages", () => {
  test("copy button puts the email on the clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openHome(page);
    await page.locator(".ft-copy").click();
    await expect(page.locator(".ft-copy")).toContainText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("rakshith.bs25@gmail.com");
  });

  test("Impressum and Datenschutz pages open", async ({ page }) => {
    await openHome(page);
    await page.locator('.ft-legal a[href="#impressum"]').click();
    await expect(page.locator("#impV h1")).toHaveText("Impressum");
    await page.goto("/#datenschutz");
    await expect(page.locator("#dsV h1")).toHaveText("Datenschutzerklärung");
  });

  test("copyright shows the current year", async ({ page }) => {
    await openHome(page);
    await expect(page.locator("[data-year]")).toHaveText(String(new Date().getFullYear()));
  });
});
