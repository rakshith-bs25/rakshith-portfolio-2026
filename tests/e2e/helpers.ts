import { expect, type Page } from "@playwright/test";

/** Open the home page and wait until the client-side app has booted. */
export async function openHome(page: Page, path = "/") {
  await page.goto(path);
  await expect(page.locator("#site-root[data-booted]")).toBeAttached();
  await expect(page.locator("#grid [data-go]").first()).toBeVisible();
  // window.RS is set by site.js once everything is wired
  await page.waitForFunction(() => Boolean((window as unknown as { RS?: unknown }).RS));
}

/** Ask Rakshith AI and return the text of its answer once it has finished typing. */
export async function ask(page: Page, question: string) {
  await page.evaluate((q) => (window as unknown as { RS: { ask: (q: string) => void } }).RS.ask(q), question);
  await expect(page).toHaveURL(/#chat$/);
  const answer = page.locator("#thread .row.a").last();
  await expect(answer.locator(".acts")).toBeVisible({ timeout: 15_000 }); // actions appear when typing is done
  return (await answer.innerText()).trim();
}
