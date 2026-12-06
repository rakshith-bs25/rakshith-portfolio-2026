import { test, expect } from "@playwright/test";
import { openHome } from "./helpers";

test.describe("Home page", () => {
  test("loads with no errors in the console", async ({ page }) => {
    const errors: string[] = [];
    // Vercel's analytics script only exists on Vercel; leaderboard storage is optional
    const allowed = /\/_vercel\/insights\/|\/api\/leaderboard/;
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => r.status() >= 400 && !allowed.test(r.url()) && errors.push(`${r.status()} ${r.url()}`));
    page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
    await openHome(page);
    await expect(page).toHaveTitle(/Rakshith Shivananjegowda/);
    expect(errors).toEqual([]);
  });

  test("hero shows the role, photo and live Berlin time", async ({ page }) => {
    await openHome(page);
    await expect(page.locator(".hero h1")).toContainText("Full-stack engineer");
    await expect(page.locator(".me-card img")).toBeVisible();
    await expect(page.locator(".me-meta .loc-t")).toHaveText(/^\d{2}:\d{2}$/);
    await expect(page.locator(".me-meta .now")).not.toBeEmpty();
  });

  test("every menu link scrolls to its section", async ({ page }) => {
    await openHome(page);
    for (const id of ["about", "experience", "projects", "quality", "arcade", "contact"]) {
      await page.locator(`.nav a.l[href="#${id}"]`).click();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test("no sideways scrolling on a 360px phone", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    await openHome(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("Personal company links", () => {
  test("/for/sap greets the SAP team and stays out of Google", async ({ page }) => {
    await openHome(page, "/for/sap");
    await expect(page.locator(".hello-co")).toHaveText(/Hi SAP team/);
    await expect(page).toHaveTitle(/For SAP/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });

  test("the normal homepage shows no company greeting", async ({ page }) => {
    await openHome(page);
    await expect(page.locator(".hello-co")).toHaveCount(0);
  });
});
