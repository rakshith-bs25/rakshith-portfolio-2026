import { test, expect } from "@playwright/test";
import { openHome, ask } from "./helpers";

test.describe("Rakshith AI", () => {
  test("answers a skill question with links to sources", async ({ page }) => {
    await openHome(page);
    const answer = await ask(page, "What has Rakshith done with Spring Boot?");
    expect(answer).toContain("TradeFlow");
    await expect(page.locator("#thread .row.a").last().locator(".srcs a").first()).toBeVisible();
  });

  test("checks a pasted job ad against his skills", async ({ page }) => {
    await openHome(page);
    await page.goto("/#chat");
    await page.locator("#jdB").click();
    await page.locator("#sendC").click();
    const answer = page.locator("#thread .row.a").last();
    await expect(answer.locator(".acts")).toBeVisible({ timeout: 15_000 });
    await expect(answer).toContainText(/matches \d+ of the \d+ skills/);
  });

  test("says so when it does not know, instead of guessing", async ({ page }) => {
    await openHome(page);
    const answer = await ask(page, "What has Rakshith done with Kotlin?");
    expect(answer).toContain("won't guess");
  });

  test("select any text, then Ask my AI opens the chat with it", async ({ page }) => {
    await openHome(page);
    await page.locator("#experience").scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const el = document.querySelector("#xp")!;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = walker.nextNode())) {
        const i = (n as Text).data.indexOf("Playwright");
        if (i >= 0) {
          const r = document.createRange();
          r.setStart(n, i);
          r.setEnd(n, i + "Playwright".length);
          getSelection()!.removeAllRanges();
          getSelection()!.addRange(r);
          return;
        }
      }
    });
    const bubble = page.locator(".ask-sel");
    await expect(bubble).toBeVisible();
    await bubble.click();
    await expect(page).toHaveURL(/#chat$/);
    await expect(page.locator("#thread .row.u").last()).toContainText("Playwright");
  });

  test("chats are kept after a reload", async ({ page }) => {
    await openHome(page);
    await ask(page, "What is he working on now?");
    await page.reload();
    await page.goto("/#chat");
    await expect(page.locator("#hist button").first()).toContainText("What is he working on now?");
  });
});
