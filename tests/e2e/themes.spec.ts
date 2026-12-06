import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test.describe("Themes and language", () => {
  test("colour theme recolours the page and is remembered", async ({ page }) => {
    await openHome(page);
    const about = page.locator("#about");
    const before = await about.evaluate((el) => getComputedStyle(el).backgroundColor);
    await page.locator("#tpBtn").click();
    await page.locator('.tp-o[data-s="forest"]').click();
    await expect(page.locator("#tpPop")).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("data-scheme", "forest");
    await expect.poll(() => about.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-scheme", "forest");
  });

  test("theme picker works with the keyboard", async ({ page }) => {
    await openHome(page);
    await page.locator("#tpBtn").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator('.tp-o[aria-checked="true"]')).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("html")).toHaveAttribute("data-scheme", "forest");
    await page.keyboard.press("Escape");
    await expect(page.locator("#tpPop")).toBeHidden();
    await expect(page.locator("#tpBtn")).toBeFocused();
  });

  test("dark mode is remembered", async ({ page }) => {
    await openHome(page);
    const start = await page.locator("html").getAttribute("data-theme");
    await page.locator("#theme").click();
    const next = await page.locator("html").getAttribute("data-theme");
    expect(next).not.toBe(start);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", next!);
  });

  test("German switch translates the buttons", async ({ page }) => {
    await openHome(page);
    await page.locator("#lang").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.locator(".nav .btn.pri")).toHaveText("Meine KI fragen");
    await expect(page.locator(".me-meta .now")).not.toBeEmpty();
  });
});
