import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

const PROJECTS = ["tradeflow", "query-engine", "costiq", "newborn", "chess", "maritime"];

test.describe("Projects", () => {
  test("all 6 projects are listed", async ({ page }) => {
    await openHome(page);
    await expect(page.locator("#grid [data-go]")).toHaveCount(PROJECTS.length);
  });

  test("filters narrow the list and All brings everything back", async ({ page }) => {
    await openHome(page);
    await page.locator('#filt [data-c="AI"]').click();
    const ai = await page.locator("#grid [data-go]").count();
    expect(ai).toBeGreaterThan(0);
    expect(ai).toBeLessThan(PROJECTS.length);
    await page.locator('#filt [data-c="All"]').click();
    await expect(page.locator("#grid [data-go]")).toHaveCount(PROJECTS.length);
  });

  for (const id of PROJECTS) {
    test(`case study opens: ${id}`, async ({ page }) => {
      await openHome(page);
      await page.locator(`#grid [data-go="${id}"]`).click();
      await expect(page).toHaveURL(new RegExp(`#project-${id}$`));
      await expect(page.locator("#caseV")).toHaveClass(/\bon\b/);
      await expect(page.locator("#csBody h1")).toBeVisible();
    });
  }

  test("back from a case study returns to the same card", async ({ page }) => {
    await openHome(page);
    await page.locator('#grid [data-go="costiq"]').click();
    // the highlight only lasts ~1.6s, so record it the moment it appears
    await page.evaluate(() => {
      const w = window as unknown as { __flashed?: string };
      new MutationObserver((list) => {
        for (const m of list) {
          const el = m.target as HTMLElement;
          if (el.classList.contains("flash")) w.__flashed = el.dataset.go;
        }
      }).observe(document.getElementById("grid")!, { subtree: true, attributes: true, attributeFilter: ["class"] });
    });
    await page.locator("[data-back]").first().click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#grid [data-go="costiq"]')).toBeInViewport();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __flashed?: string }).__flashed)).toBe("costiq");
  });
});
