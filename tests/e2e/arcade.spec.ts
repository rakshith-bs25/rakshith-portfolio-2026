import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test.describe("Arcade", () => {
  test("lists all 8 games", async ({ page }) => {
    await openHome(page);
    await expect(page.locator("#arcRoot .arc-card")).toHaveCount(8);
  });

  test("a game opens in its own window and closes again", async ({ page }) => {
    await openHome(page);
    await page.goto("/#arcade-spotbug");
    const win = page.getByRole("dialog", { name: "Spot the Bug" });
    await expect(win).toBeVisible();
    await page.locator("#arcClose").click();
    await expect(win).toBeHidden();
  });
});
