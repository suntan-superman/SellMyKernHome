import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.route("**/api/homeowner-chat", async (route) => {
    const body = route.request().postDataJSON();
    if (body.action === "event") return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, recorded: true }) });
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        answer: "Selling as-is generally means marketing a property in its current condition. Applicable seller disclosures may still be required.",
        topic: "Selling as-is",
        resources: [{ id: "as_is_guide", label: "Selling a house as-is in Bakersfield", url: "https://sellmykernhome.com/sell-house-as-is-bakersfield" }],
      }),
    });
  });
});
test("anonymous homeowner chat is keyboard accessible, bounded, and not persisted", async ({ page }) => {
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Open SellMyKernHome AI homeowner assistant" });
  await launcher.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "SellMyKernHome Assistant" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("You don't need to provide your name, address, email, or phone number");
  await expect(page.getByRole("button", { name: "Can I sell my house as-is?" })).toBeVisible();
  await page.getByRole("button", { name: "Can I sell my house as-is?" }).click();
  await expect(dialog).toContainText("Selling as-is generally means");
  await expect(page.getByRole("link", { name: "Selling a house as-is in Bakersfield" })).toHaveAttribute("href", "https://sellmykernhome.com/sell-house-as-is-bakersfield");
  await expect(page.getByRole("link", { name: /optional inquiry form/ })).toBeVisible();
  await page.getByRole("button", { name: "Clear conversation" }).click();
  await expect(dialog).toContainText("No transcript was saved");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(launcher).toBeFocused();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.includes("chat")))).toEqual([]);
});

test("chat works at 390px without overflow or serious accessibility violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/contact");
  await page.getByRole("button", { name: "Open SellMyKernHome AI homeowner assistant" }).click();
  const dialog = page.getByRole("dialog", { name: "SellMyKernHome Assistant" });
  await expect(dialog).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  const box = await dialog.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  const results = await new AxeBuilder({ page }).include(".smkh-chat-panel").analyze();
  expect(results.violations.filter((violation) => ["serious", "critical"].includes(violation.impact))).toEqual([]);
});

test("chat is absent from authentication and Admin routes", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByRole("button", { name: "Open SellMyKernHome AI homeowner assistant" })).toHaveCount(0);
});

