import { test, expect } from "@playwright/test";
import { articles, isArticleForMarket } from "../../content/articles.js";
import { MARKETS } from "../../lib/markets.js";

const marketId = process.env.WORKSIDE_MARKET_ID || "kern-ca";
const market = MARKETS[marketId];
const publicArticles = articles.filter((item) => item.approvedForIndexing && isArticleForMarket(item, marketId));

test("published market guides are discoverable, canonical, structured, and responsive", async ({ page }) => {
  const insights = await page.goto("/insights");
  expect(insights?.status()).toBe(200);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  for (const article of publicArticles) {
    const route = article.route || `/insights/${article.slug}`;
    await expect(page.locator(`a[href="${route}"]`).first()).toBeVisible();
    expect(sitemap).toContain(`https://${market.domain}${route}`);
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(article.title);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://${market.domain}${route}`);
    expect(await page.locator('script[type="application/ld+json"]').first().textContent()).toContain('"@type":"Article"');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${route} horizontal overflow`).toBeLessThanOrEqual(1);
    if (article.language === "es") await expect(page.locator("main[lang=es]")).toHaveCount(1);
    await page.goto("/insights");
  }
});
