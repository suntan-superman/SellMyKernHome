import { test, expect } from "@playwright/test";

const markets = [
  { id: "kern-ca", name: "Synthetic Seller", brand: "Sell My Kern Home" },
  { id: "polk-fl", name: "Polk Example", brand: "Sell My Polk County Home" },
  { id: "hidalgo-tx", name: "Hidalgo Example", brand: "Sell My Hidalgo Home" },
  { id: "baton-rouge-la", name: "Baton Rouge Example", brand: "Sell My Baton Rouge Home" },
];

test("lead detail requires an authenticated Admin membership", async ({ page }) => {
  await page.goto("/admin/leads/33333333-3333-4333-8333-333333333333");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("all four market leads open with their own label and optional fields", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email address").fill("admin@example.test");
  await page.getByRole("textbox", { name: "Password" }).fill("synthetic-admin-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);

  for (const market of markets) {
    await page.goto(`/admin?market=${market.id}`);
    await expect(page.locator(".admin-lead-row")).toHaveCount(1);
    await page.getByRole("link", { name: new RegExp(market.name) }).click();
    await expect(page.getByRole("heading", { name: market.name })).toBeVisible();
    await expect(page.locator(".admin-detail-heading .eyebrow")).toContainText(market.brand);
    await expect(page.getByLabel("Status")).toBeEnabled();
    await expect(page.getByLabel("Follow-up date")).toBeEnabled();
    await expect(page.getByLabel("Internal notes")).toBeEnabled();
    await expect(page.getByRole("heading", { name: "Audit history" })).toBeVisible();
  }

  await page.goto("/admin?market=hidalgo-tx");
  await page.getByRole("link", { name: /Hidalgo Example/ }).click();
  await expect(page.getByText("Not provided").first()).toBeVisible();
  await expect(page.getByText("No audit events recorded.")).toBeVisible();

  const malformed = await page.goto("/admin/leads/not-a-uuid");
  expect(malformed.status()).toBe(404);
  const missing = await page.goto("/admin/leads/77777777-7777-4777-8777-777777777777");
  expect(missing.status()).toBe(404);
});
