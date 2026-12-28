import test from "node:test";
import assert from "node:assert/strict";
import { articles, isArticleForMarket } from "../content/articles.js";
import { MARKET_ARTICLE_ROUTES } from "../content/article-routes.js";
import { MARKETS } from "../lib/markets.js";
import { expansionContent } from "../content/expansion-markets.js";

// These existing supplements have a local legal, language, or property focus.
const marketSupplements = new Map([
  ["selling-house-open-insurance-claim-california", "kern-ca"],
  ["selling-house-old-roof-polk-county", "polk-fl"],
  ["selling-house-multiple-owners-hidalgo-county", "hidalgo-tx"],
  ["vender-casa-condado-hidalgo", "hidalgo-tx"],
  ["louisiana-succession-inherited-home", "baton-rouge-la"],
]);

const requiredTopics = ["as-is", "carrying-costs", "disclosure", "foreclosure", "inheritance", "tenant-occupied", "water-damage"];
const marketIds = Object.keys(MARKETS).sort();
const pathFor = (article) => article.route || `/insights/${article.slug}`;

test("each shared published topic has one reviewed article per market", () => {
  const topics = new Map();
  for (const article of articles.filter((entry) => entry.approvedForIndexing)) {
    const market = article.marketId || "kern-ca";
    assert.ok(MARKETS[market], article.slug);
    if (marketSupplements.has(article.slug)) {
      assert.equal(marketSupplements.get(article.slug), market, article.slug);
      assert.equal(article.topic, undefined, article.slug);
      continue;
    }
    assert.ok(article.topic, `${article.slug} needs a network topic and a reviewed version for all markets`);
    const covered = topics.get(article.topic) || new Set();
    assert.ok(!covered.has(market), `${article.topic} has two approved articles for ${market}`);
    covered.add(market);
    topics.set(article.topic, covered);
  }

  for (const topic of requiredTopics) assert.ok(topics.has(topic), topic);
  for (const [topic, covered] of topics) assert.deepEqual([...covered].sort(), marketIds, topic);
});

test("the market route catalog publishes each approved guide once and keeps drafts private", () => {
  for (const market of marketIds) {
    const publicArticles = articles.filter((article) => article.approvedForIndexing && isArticleForMarket(article, market));
    const urls = MARKET_ARTICLE_ROUTES[market];
    assert.deepEqual(urls, publicArticles.map(pathFor));
    assert.equal(new Set(urls).size, urls.length, market);
    assert.equal(new Set(publicArticles.map((article) => article.title)).size, urls.length, market);
    for (const article of publicArticles) {
      assert.ok(article.sources.length > 0, article.slug);
      assert.ok(article.sources.every(([, url]) => new URL(url).protocol === "https:"), article.slug);
      assert.ok(!article.route || article.route.startsWith("/es/guias/"), article.slug);
      for (const [href] of article.related.filter(([link]) => link.startsWith("/insights/"))) {
        assert.ok(urls.includes(href.split("#")[0]), `${article.slug} links to unpublished guide ${href}`);
      }
    }
  }
  for (const draft of articles.filter((article) => !article.approvedForIndexing)) {
    assert.ok(!MARKET_ARTICLE_ROUTES[draft.marketId || "kern-ca"].includes(pathFor(draft)), draft.slug);
  }
});

test("market home and insights discovery links use published local guides and tools", () => {
  const tools = new Set(["/tools/home-sale-net-proceeds-calculator", "/tools/home-carrying-cost-calculator", "/tools/which-selling-option-fits-me"]);
  for (const [market, content] of Object.entries(expansionContent)) {
    const paths = content.sections.flatMap(({ link }) => link ? [link[0]] : []);
    assert.ok(paths.length > 0, market);
    assert.equal(new Set(paths).size, paths.length, market);
    for (const path of paths) {
      assert.ok(MARKET_ARTICLE_ROUTES[market].includes(path) || tools.has(path), `${market}: ${path}`);
    }
  }
});
