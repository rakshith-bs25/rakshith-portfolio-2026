import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test.describe("Search (⌘K)", () => {
  test("keyboard shortcut finds a project and opens it", async ({ page }) => {
    await openHome(page);
    await page.keyboard.press("Control+k");
    await expect(page.locator("#pIn")).toBeFocused();
    await page.keyboard.type("costiq");
    await expect(page.locator("#pList li").first()).toContainText("CostIQ");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#project-costiq$/);
  });

  test("a free question is sent to Rakshith AI", async ({ page }) => {
    await openHome(page);
    await page.locator("#kOpen").click();
    await page.locator("#pIn").fill("Does he know Docker?");
    await expect(page.locator("#pList li").last()).toContainText("Ask my AI");
    await page.locator("#pList li").last().click();
    await expect(page).toHaveURL(/#chat$/);
    await expect(page.locator("#thread .row.u").last()).toContainText("Does he know Docker?");
  });
});
